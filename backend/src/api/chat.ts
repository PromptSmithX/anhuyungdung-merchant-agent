import { runAgentTurn } from '../agent/orchestrator';
import type { RequestContext } from '../domain/context';
import { ScopeError, type TurnResult } from '../domain/ports';
import { InvalidCursorError, type ScopedContextRepo } from '../repositories/context.repo';
import type { Env } from '../worker';
import {
  AssumptionEntrySchema,
  ChatTurnSchema,
  CreateConversationBodySchema,
  PromoResultSchema,
  SendTurnBodySchema,
  UiCardSchema,
  type ChatMessageDTO,
  type ChatTurn,
} from './dto';
import { ApiHttpError, jsonError, jsonOk } from './errors';
import { enforceChatTurnLimit } from './rate-limit';
import { createAppDeps } from '../worker';
import { z } from 'zod';

const UuidSchema = z.string().uuid();

export function toChatTurnDTO(
  result: TurnResult,
  meta: { requestId: string; dataAsOf: string; artifactVersion: string },
): ChatTurn {
  const uiCards = (result.uiCards ?? [])
    .flatMap((card) => {
      const parsed = UiCardSchema.safeParse(card);
      return parsed.success ? [parsed.data] : [];
    })
    .slice(0, 6);

  const scenarioSnapshots = (result.scenarioSnapshots ?? []).flatMap((snap) => {
    const parsed = PromoResultSchema.safeParse(snap);
    return parsed.success ? [parsed.data] : [];
  });

  const assumptions = (result.assumptions ?? []).flatMap((entry) => {
    const parsed = AssumptionEntrySchema.safeParse(entry);
    return parsed.success ? [parsed.data] : [];
  });

  return ChatTurnSchema.parse({
    status: result.status,
    conversationId: result.conversationId,
    userMessageId: result.userMessageId,
    assistantMessageId: result.assistantMessageId,
    answerText: result.answerText,
    uiCards,
    scenarioSnapshots,
    assumptions,
    limitations: Array.isArray(result.limitations) ? result.limitations : [],
    followUpQuestion: result.followUpQuestion ?? null,
    suggestedQuestions: result.suggestedQuestions ?? [],
    persisted: Boolean(result.persisted),
    retryable: Boolean(result.retryable),
    errorCode: result.errorCode ?? null,
    requestId: meta.requestId,
    dataAsOf: meta.dataAsOf,
    artifactVersion: meta.artifactVersion,
  });
}

async function parseJsonBody(request: Request, allowEmpty = false): Promise<unknown> {
  const raw = await request.text();
  if (!raw.trim()) {
    if (allowEmpty) return {};
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Thiếu nội dung JSON hợp lệ.');
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Nội dung JSON không hợp lệ.');
  }
}

function parseLimitParam(raw: string | null, defaultLimit: number, maxLimit: number): number {
  if (raw === null || raw === '') return defaultLimit;
  const n = Number(raw);
  if (!Number.isSafeInteger(n) || n < 1 || n > maxLimit) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Tham số limit không hợp lệ.');
  }
  return n;
}

export async function handleCreateConversation(
  request: Request,
  ctx: RequestContext,
): Promise<Response> {
  const raw = await parseJsonBody(request, true);
  const parsed = CreateConversationBodySchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Dữ liệu tạo hội thoại không hợp lệ.');
  }
  if (
    parsed.data.entryContext &&
    parsed.data.entryContext.artifactVersion !== ctx.snapshot.version
  ) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Phiên bản dữ liệu không khớp.');
  }
  return jsonOk({
    conversationId: crypto.randomUUID(),
    requestId: ctx.requestId,
  });
}

export async function handleListConversations(
  ctx: RequestContext,
  url: URL,
  contextRepo: ScopedContextRepo,
): Promise<Response> {
  const cursor = url.searchParams.get('cursor') || undefined;
  const limit = parseLimitParam(url.searchParams.get('limit'), 20, 50);

  try {
    const page = await contextRepo.listConversations(ctx, { cursor, limit });
    return jsonOk({
      items: page.items,
      nextCursor: page.nextCursor,
      requestId: ctx.requestId,
    });
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      throw new ApiHttpError(400, 'INVALID_INPUT', error.message);
    }
    throw error;
  }
}

export async function handleListMessages(
  ctx: RequestContext,
  conversationId: string,
  url: URL,
  contextRepo: ScopedContextRepo,
): Promise<Response> {
  if (!UuidSchema.safeParse(conversationId).success) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Mã hội thoại không hợp lệ.');
  }
  const cursor = url.searchParams.get('cursor') || undefined;
  const limit = parseLimitParam(url.searchParams.get('limit'), 50, 100);

  try {
    const page = await contextRepo.listMessagesPage(ctx, conversationId, { cursor, limit });
    if (!page) {
      return jsonError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại.', false, ctx.requestId);
    }

    const messages: ChatMessageDTO[] = page.messages.map((m) => ({
      messageId: m.messageId,
      role: m.role,
      sequenceNo: m.sequenceNo,
      createdAt: m.createdAt,
      text: m.content,
      clientRequestId: m.clientRequestId,
      turn:
        m.role === 'assistant' && m.contextSnapshot?.turnResult
          ? toChatTurnDTO(m.contextSnapshot.turnResult, {
              requestId: ctx.requestId,
              dataAsOf: m.dataAsOf ?? ctx.snapshot.dataAsOf,
              artifactVersion: ctx.snapshot.version,
            })
          : null,
    }));

    return jsonOk({
      conversationId,
      messages,
      nextCursor: page.nextCursor,
      requestId: ctx.requestId,
    });
  } catch (error) {
    if (error instanceof InvalidCursorError) {
      throw new ApiHttpError(400, 'INVALID_INPUT', error.message);
    }
    if (error instanceof ScopeError) {
      return jsonError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại.', false, ctx.requestId);
    }
    throw error;
  }
}

export async function handleSendMessage(
  request: Request,
  ctx: RequestContext,
  conversationId: string,
  env: Env,
): Promise<Response> {
  if (!UuidSchema.safeParse(conversationId).success) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Mã hội thoại không hợp lệ.');
  }

  const raw = await parseJsonBody(request, false);
  const parsed = SendTurnBodySchema.safeParse(raw);
  if (!parsed.success) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Nội dung tin nhắn không hợp lệ.');
  }
  if (
    parsed.data.entryContext &&
    parsed.data.entryContext.artifactVersion !== ctx.snapshot.version
  ) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Phiên bản dữ liệu không khớp.');
  }

  const allowed = await enforceChatTurnLimit(ctx.sessionId, env);
  if (!allowed) {
    return jsonError(
      429,
      'RATE_LIMITED',
      'Bạn đã vượt quá giới hạn lượt hỏi. Vui lòng thử lại sau.',
      true,
      ctx.requestId,
    );
  }

  const deps = createAppDeps(env);
  if (!deps.model) {
    return jsonError(
      503,
      'MODEL_NOT_CONFIGURED',
      'Chưa cấu hình mô hình để xử lý yêu cầu.',
      false,
      ctx.requestId,
    );
  }

  const result = await runAgentTurn(
    ctx,
    {
      conversationId,
      clientRequestId: parsed.data.clientRequestId,
      text: parsed.data.text,
      entryContext: parsed.data.entryContext,
    },
    { ...deps, model: deps.model },
  );

  if (result.status === 'error') {
    if (result.errorCode === 'FORBIDDEN_SCOPE') {
      return jsonError(404, 'NOT_FOUND', 'Không tìm thấy hội thoại.', false, ctx.requestId);
    }
    if (result.errorCode === 'CONVERSATION_CONFLICT' || result.errorCode === 'CONFLICT') {
      return jsonError(
        409,
        'CONFLICT',
        result.answerText || 'Hội thoại vừa thay đổi, vui lòng thử lại.',
        true,
        ctx.requestId,
      );
    }
    if (result.errorCode === 'INVALID_INPUT') {
      return jsonError(400, 'INVALID_INPUT', result.answerText, false, ctx.requestId);
    }
    if (result.errorCode === 'LOOP_EXHAUSTED') {
      return jsonError(
        502,
        'MODEL_ERROR',
        result.answerText || 'Không thể hoàn tất câu trả lời từ mô hình.',
        true,
        ctx.requestId,
      );
    }
    if (
      result.errorCode === 'MODEL_UNAVAILABLE' ||
      result.errorCode === 'PERSISTENCE_FAILED' ||
      result.errorCode === 'CONTEXT_UNAVAILABLE'
    ) {
      return jsonError(
        503,
        'UNAVAILABLE',
        result.answerText || 'Dịch vụ tạm thời gián đoạn, vui lòng thử lại.',
        true,
        ctx.requestId,
      );
    }
    return jsonError(
      500,
      'INTERNAL',
      'Đã xảy ra lỗi khi xử lý yêu cầu.',
      Boolean(result.retryable),
      ctx.requestId,
    );
  }

  return jsonOk(
    toChatTurnDTO(result, {
      requestId: ctx.requestId,
      dataAsOf: ctx.snapshot.dataAsOf,
      artifactVersion: ctx.snapshot.version,
    }),
  );
}
