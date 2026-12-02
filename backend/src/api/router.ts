import { getSnapshotMeta, sessionRequestContext } from '../config';
import type { Env } from '../worker';
import { createAppDeps } from '../worker';
import {
  handleCreateConversation,
  handleListConversations,
  handleListMessages,
  handleSendMessage,
  handleSendMessageStream,
  type StreamDepsOverride,
} from './chat';
import { handleLedger, handleLedgerInsight, handleOverview } from './dashboard';
import { ApiHttpError, jsonError, withNoStore } from './errors';
import { authenticateSession, checkOriginForPost, handleCreateSession } from './session';

const CONV_MESSAGES_RE = /^\/api\/conversations\/([^/]+)\/messages$/;
const CONV_MESSAGES_STREAM_RE = /^\/api\/conversations\/([^/]+)\/messages\/stream$/;

async function handleHealth(env: Env): Promise<Response> {
  const artifactVersion = getSnapshotMeta().artifactVersion;
  try {
    await env.DB.prepare('SELECT 1 AS ok').first();
    return Response.json({ ok: true, artifactVersion, db: 'ok' });
  } catch {
    return Response.json({ ok: false, artifactVersion, db: 'error' }, { status: 503 });
  }
}

export async function handleApiRequest(
  request: Request,
  env: Env,
  execCtx?: ExecutionContext,
  depsOverride?: StreamDepsOverride,
): Promise<Response> {
  const url = new URL(request.url);
  if (request.method === 'GET' && url.pathname === '/health') {
    return handleHealth(env);
  }

  const requestId = crypto.randomUUID();
  try {
    if (request.method === 'POST' && url.pathname === '/api/session') {
      return withNoStore(await handleCreateSession(request, env, url, requestId));
    }

    if (request.method === 'POST' && !checkOriginForPost(request, url)) {
      return jsonError(403, 'FORBIDDEN_ORIGIN', 'Nguồn yêu cầu không hợp lệ.', false, requestId);
    }

    const auth = await authenticateSession(request, env);
    if (!auth.ok) {
      if (auth.reason === 'misconfigured') {
        return jsonError(
          503,
          'UNAVAILABLE',
          'Hệ thống chưa cấu hình khóa phiên làm việc.',
          false,
          requestId,
        );
      }
      return jsonError(401, 'UNAUTHORIZED', 'Phiên làm việc không hợp lệ hoặc đã hết hạn.', false, requestId);
    }

    const ctx = sessionRequestContext(env, auth.sessionId);
    ctx.requestId = requestId;
    const deps = createAppDeps(env);

    if (request.method === 'GET' && url.pathname === '/api/merchant/overview') {
      return withNoStore(await handleOverview(ctx, deps));
    }
    if (request.method === 'GET' && url.pathname === '/api/merchant/ledger') {
      return withNoStore(await handleLedger(ctx, url, deps));
    }
    if (request.method === 'GET' && url.pathname === '/api/merchant/ledger/insight') {
      return withNoStore(await handleLedgerInsight(ctx, url, deps));
    }
    if (request.method === 'POST' && url.pathname === '/api/conversations') {
      return withNoStore(await handleCreateConversation(request, ctx));
    }
    if (request.method === 'GET' && url.pathname === '/api/conversations') {
      return withNoStore(await handleListConversations(ctx, url, deps.contextRepo));
    }

    const streamMatch = CONV_MESSAGES_STREAM_RE.exec(url.pathname);
    if (streamMatch && request.method === 'POST') {
      const conversationId = decodeURIComponent(streamMatch[1]!);
      return await handleSendMessageStream(request, ctx, conversationId, env, execCtx, depsOverride);
    }

    const msgMatch = CONV_MESSAGES_RE.exec(url.pathname);
    if (msgMatch) {
      const conversationId = decodeURIComponent(msgMatch[1]!);
      if (request.method === 'GET') {
        return withNoStore(await handleListMessages(ctx, conversationId, url, deps.contextRepo));
      }
      if (request.method === 'POST') {
        return withNoStore(await handleSendMessage(request, ctx, conversationId, env));
      }
    }

    return jsonError(404, 'NOT_FOUND', 'Không tìm thấy đường dẫn API.', false, requestId);
  } catch (error) {
    if (error instanceof ApiHttpError) {
      return jsonError(
        error.httpStatus,
        error.errorCode,
        error.message,
        error.retryable,
        requestId,
      );
    }
    return jsonError(
      500,
      'INTERNAL',
      'Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau.',
      true,
      requestId,
    );
  }
}
