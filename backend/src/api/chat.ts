import { runAgentTurn } from '../agent/orchestrator';
import { describeToolStep } from '../agent/step-labels';
import type { RequestContext } from '../domain/context';
import { ScopeError, type TurnResult } from '../domain/ports';
import { InvalidCursorError, type ScopedContextRepo } from '../repositories/context.repo';
import type { Env } from '../worker';
import { createAppDeps } from '../worker';
import {
  AgentToolNameSchema,
  AssumptionEntrySchema,
  ChatStepSchema,
  ChatStreamEventSchema,
  ChatTurnSchema,
  CreateConversationBodySchema,
  PromoResultSchema,
  SendTurnBodySchema,
  UiCardSchema,
  type ChatMessageDTO,
  type ChatStep,
  type ChatStreamEvent,
  type ChatTurn,
  type SendTurnBody,
} from './dto';
import { ApiHttpError, jsonError, jsonOk } from './errors';
import { enforceChatTurnLimit } from './rate-limit';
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

  const steps: ChatStep[] = (result.trace ?? []).flatMap((entry) => {
    const toolParsed = AgentToolNameSchema.safeParse(entry.toolName);
    if (!toolParsed.success) return [];
    const toolName = toolParsed.data;
    const status: ChatStep['status'] =
      entry.status !== 'rejected' && entry.errorCode === null ? 'done' : 'failed';
    const hasStoredLabel = typeof entry.label === 'string' && entry.label.length > 0;
    const fallbackDesc = hasStoredLabel ? null : describeToolStep(toolName, entry.args ?? null);
    const label = hasStoredLabel ? entry.label! : fallbackDesc!.label;
    const detail = entry.detail !== undefined ? entry.detail : (fallbackDesc?.detail ?? null);
    const durationMs =
      typeof entry.durationMs === 'number' && Number.isFinite(entry.durationMs) && entry.durationMs >= 0
        ? Math.round(entry.durationMs)
        : null;
    const parsedStep = ChatStepSchema.safeParse({
      stepId: entry.callId,
      toolName,
      label,
      detail,
      status,
      durationMs,
    });
    return parsedStep.success ? [parsedStep.data] : [];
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
    steps,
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

type AppDeps = ReturnType<typeof createAppDeps>;
type ReadyAppDeps = Omit<AppDeps, 'model'> & { model: NonNullable<AppDeps['model']> };

async function prepareSendTurn(
  request: Request,
  ctx: RequestContext,
  conversationId: string,
  env: Env,
  depsOverride?: Partial<AppDeps>,
): Promise<
  | { ok: true; body: SendTurnBody; deps: ReadyAppDeps }
  | { ok: false; errorResponse: Response }
> {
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
    return {
      ok: false,
      errorResponse: jsonError(
        429,
        'RATE_LIMITED',
        'Bạn đã vượt quá giới hạn lượt hỏi. Vui lòng thử lại sau.',
        true,
        ctx.requestId,
      ),
    };
  }

  const deps: AppDeps = { ...createAppDeps(env), ...depsOverride };
  if (!deps.model) {
    return {
      ok: false,
      errorResponse: jsonError(
        503,
        'MODEL_NOT_CONFIGURED',
        'Chưa cấu hình mô hình để xử lý yêu cầu.',
        false,
        ctx.requestId,
      ),
    };
  }

  return { ok: true, body: parsed.data, deps: { ...deps, model: deps.model } };
}

function mapTurnError(result: TurnResult): {
  httpStatus: number;
  code: string;
  message: string;
  retryable: boolean;
} {
  if (result.errorCode === 'FORBIDDEN_SCOPE') {
    return { httpStatus: 404, code: 'NOT_FOUND', message: 'Không tìm thấy hội thoại.', retryable: false };
  }
  if (result.errorCode === 'CONVERSATION_CONFLICT' || result.errorCode === 'CONFLICT') {
    return {
      httpStatus: 409,
      code: 'CONFLICT',
      message: result.answerText || 'Hội thoại vừa thay đổi, vui lòng thử lại.',
      retryable: true,
    };
  }
  if (result.errorCode === 'INVALID_INPUT') {
    return { httpStatus: 400, code: 'INVALID_INPUT', message: result.answerText, retryable: false };
  }
  if (result.errorCode === 'LOOP_EXHAUSTED') {
    return {
      httpStatus: 502,
      code: 'MODEL_ERROR',
      message: result.answerText || 'Không thể hoàn tất câu trả lời từ mô hình.',
      retryable: true,
    };
  }
  if (
    result.errorCode === 'MODEL_UNAVAILABLE' ||
    result.errorCode === 'PERSISTENCE_FAILED' ||
    result.errorCode === 'CONTEXT_UNAVAILABLE'
  ) {
    return {
      httpStatus: 503,
      code: 'UNAVAILABLE',
      message: result.answerText || 'Dịch vụ tạm thời gián đoạn, vui lòng thử lại.',
      retryable: true,
    };
  }
  return {
    httpStatus: 500,
    code: 'INTERNAL',
    message: 'Đã xảy ra lỗi khi xử lý yêu cầu.',
    retryable: Boolean(result.retryable),
  };
}

export function chunkAnswerText(text: string): string[] {
  if (!text) return [];
  const tokens = text.match(/\S+\s*|\s+/g);
  if (!tokens || tokens.length === 0) return [text];
  const chunks: string[] = [];
  let current = '';
  let wordCount = 0;
  for (const token of tokens) {
    current += token;
    if (/\S/.test(token)) wordCount++;
    if (wordCount >= 3) {
      chunks.push(current);
      current = '';
      wordCount = 0;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export async function handleSendMessage(
  request: Request,
  ctx: RequestContext,
  conversationId: string,
  env: Env,
): Promise<Response> {
  const prep = await prepareSendTurn(request, ctx, conversationId, env);
  if (!prep.ok) return prep.errorResponse;

  const result = await runAgentTurn(
    ctx,
    {
      conversationId,
      clientRequestId: prep.body.clientRequestId,
      text: prep.body.text,
      entryContext: prep.body.entryContext,
    },
    prep.deps,
  );

  if (result.status === 'error') {
    const mapped = mapTurnError(result);
    return jsonError(mapped.httpStatus, mapped.code, mapped.message, mapped.retryable, ctx.requestId);
  }

  return jsonOk(
    toChatTurnDTO(result, {
      requestId: ctx.requestId,
      dataAsOf: ctx.snapshot.dataAsOf,
      artifactVersion: ctx.snapshot.version,
    }),
  );
}

export type StreamDepsOverride = Partial<AppDeps> & {
  runTurn?: typeof runAgentTurn;
};

export async function handleSendMessageStream(
  request: Request,
  ctx: RequestContext,
  conversationId: string,
  env: Env,
  execCtx?: ExecutionContext,
  depsOverride?: StreamDepsOverride,
): Promise<Response> {
  const prep = await prepareSendTurn(request, ctx, conversationId, env, depsOverride);
  if (!prep.ok) return prep.errorResponse;

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const writer = writable.getWriter();
  const encoder = new TextEncoder();
  let clientDisconnected = false;
  let writeChain = Promise.resolve();

  const enqueueEvent = (event: ChatStreamEvent): Promise<void> => {
    writeChain = writeChain
      .then(async () => {
        if (clientDisconnected) return;
        const validated = ChatStreamEventSchema.safeParse(event);
        if (!validated.success) return;
        try {
          const payload = encoder.encode(`data: ${JSON.stringify(validated.data)}\n\n`);
          await writer.write(payload);
        } catch {
          clientDisconnected = true;
        }
      })
      .catch(() => {
        // Keep writeChain settled so subsequent events and writer.close() always execute.
      });
    return writeChain;
  };

  const executeTurn = depsOverride?.runTurn ?? runAgentTurn;

  const bgPromise = (async () => {
    try {
      void enqueueEvent({ type: 'turn_started', requestId: ctx.requestId });

      const result = await executeTurn(
        ctx,
        {
          conversationId,
          clientRequestId: prep.body.clientRequestId,
          text: prep.body.text,
          entryContext: prep.body.entryContext,
        },
        {
          ...prep.deps,
          onEvent(event) {
            void enqueueEvent(event);
          },
        },
      );

      if (clientDisconnected) return;

      if (result.status === 'error') {
        const mapped = mapTurnError(result);
        await enqueueEvent({
          type: 'error',
          code: mapped.code,
          message: mapped.message,
          retryable: mapped.retryable,
        });
        return;
      }

      const turn = toChatTurnDTO(result, {
        requestId: ctx.requestId,
        dataAsOf: ctx.snapshot.dataAsOf,
        artifactVersion: ctx.snapshot.version,
      });

      const chunks = chunkAnswerText(turn.answerText);
      for (let i = 0; i < chunks.length; i++) {
        if (clientDisconnected) break;
        await enqueueEvent({ type: 'answer_delta', text: chunks[i]! });
        if (i < chunks.length - 1 && !clientDisconnected) {
          await sleep(25);
        }
      }

      if (!clientDisconnected) {
        await enqueueEvent({ type: 'final', turn });
      }
    } catch {
      if (!clientDisconnected) {
        try {
          await enqueueEvent({
            type: 'error',
            code: 'INTERNAL',
            message: 'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.',
            retryable: true,
          });
        } catch {
          // Ignore serialization/write error during fatal fallback.
        }
      }
    } finally {
      await writeChain.catch(() => {});
      try {
        await writer.close();
      } catch {
        // Client already disconnected or stream closed.
      }
    }
  })();

  execCtx?.waitUntil(bgPromise);

  return new Response(readable, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      'X-Accel-Buffering': 'no',
    },
  });
}
