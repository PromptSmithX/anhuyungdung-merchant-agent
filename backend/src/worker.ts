import { buildContextInput } from './agent/context-loader';
import { createOpenAIResponsesClient } from './agent/model-client';
import { runAgentTurn } from './agent/orchestrator';
import { createCommitVerifiedTurn } from './agent/turn-persistence';
import { handleApiRequest } from './api/router';
import { budget, requestContext, type SessionLabel } from './config';
import { ScopeError, type TurnInput, type TurnResult } from './domain/ports';
import { createD1ContextRepo } from './repositories/context.repo';
import { createD1CustomerStatsRepo } from './repositories/customer.repo';
import { createD1HourlyRepo } from './repositories/hourly.repo';
import { createD1MerchantRepo } from './repositories/merchant.repo';
import { createD1PaymentRepo } from './repositories/payment.repo';

export interface Env {
  DB: D1Database;
  OPENAI_API_KEY?: string;
  OPENAI_MODEL: string;
  DEMO_MERCHANT_ID: string;
  ARTIFACT_VERSION: string;
  DEMO_DATA_AS_OF: string;
  MAX_AGENT_ROUNDS: string;
  MAX_TOOL_CALLS: string;
  DEV_HARNESS: string;
  SESSION_SECRET?: string;
  TURN_LIMIT_PER_SESSION_PER_HOUR?: string;
  TURN_LIMIT_GLOBAL_PER_DAY?: string;
  SESSION_CREATE_LIMIT_PER_IP_PER_HOUR?: string;
  ASSETS?: Fetcher;
}

export function createAppDeps(env: Env) {
  const merchant = createD1MerchantRepo(env.DB);
  const contextRepo = createD1ContextRepo(env.DB, merchant);
  return {
    hourly: createD1HourlyRepo(env.DB),
    customers: createD1CustomerStatsRepo(env.DB),
    merchant,
    payments: createD1PaymentRepo(env.DB),
    contextRepo,
    model: env.OPENAI_API_KEY
      ? createOpenAIResponsesClient({ apiKey: env.OPENAI_API_KEY, model: env.OPENAI_MODEL })
      : null,
    buildContextInput,
    commitVerifiedTurn: createCommitVerifiedTurn(contextRepo),
    config: {
      maxModelCalls: budget(env.MAX_AGENT_ROUNDS, 5, 1),
      maxToolCalls: budget(env.MAX_TOOL_CALLS, 8, 0),
    },
  };
}

export async function runTurn(env: Env, scope: SessionLabel, input: TurnInput): Promise<TurnResult> {
  const ctx = requestContext(env, scope);
  const deps = createAppDeps(env);
  if (!deps.model) {
    return {
      status: 'error', conversationId: input.conversationId, userMessageId: null,
      assistantMessageId: null, answerText: 'Chưa cấu hình mô hình để xử lý yêu cầu.',
      verifiedEvidence: [], scenarioSnapshots: [], assumptions: [], limitations: [],
      followUpQuestion: null, suggestedQuestions: [], trace: [], persisted: false, retryable: false,
      errorCode: 'MODEL_NOT_CONFIGURED',
      usage: { modelCalls: 0, toolCalls: 0, inputTokens: 0, outputTokens: 0, latencyMs: 0 },
    };
  }
  return runAgentTurn(ctx, input, { ...deps, model: deps.model });
}

function sessionLabel(value: unknown): SessionLabel | null {
  if (value === undefined || value === null || value === 'demo-a') return 'demo-a';
  return value === 'demo-b' ? value : null;
}

function localHost(request: Request): boolean {
  const host = request.headers.get('Host');
  return host !== null && /^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host);
}

export default {
  async fetch(request: Request, env: Env, execCtx?: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/health' || url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return handleApiRequest(request, env, execCtx);
    }
    if (url.pathname.startsWith('/dev/')) {
      if (env.DEV_HARNESS !== '1' || !localHost(request)) return new Response('Not found', { status: 404 });
      try {
        if (request.method === 'POST' && url.pathname === '/dev/turn') {
          const body = await request.json() as Record<string, unknown>;
          const session = sessionLabel(body.session);
          if (!session || typeof body.conversationId !== 'string' ||
              typeof body.clientRequestId !== 'string' || typeof body.text !== 'string') {
            return Response.json({ error: 'INVALID_INPUT' }, { status: 400 });
          }
          return Response.json(await runTurn(env, session, {
            conversationId: body.conversationId, clientRequestId: body.clientRequestId, text: body.text,
          }));
        }
        if (request.method === 'GET' && url.pathname === '/dev/history') {
          const session = sessionLabel(url.searchParams.get('session'));
          const conversationId = url.searchParams.get('conversationId');
          if (!session || !conversationId) return Response.json({ error: 'INVALID_INPUT' }, { status: 400 });
          const ctx = requestContext(env, session);
          return Response.json(await createAppDeps(env).contextRepo.listHistory(ctx, conversationId));
        }
        return new Response('Not found', { status: 404 });
      } catch (error) {
        if (error instanceof ScopeError) return Response.json({ error: 'FORBIDDEN_SCOPE' }, { status: 403 });
        return Response.json({ error: 'REQUEST_FAILED' }, { status: 500 });
      }
    }
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response('Not found', { status: 404 });
  },
} satisfies ExportedHandler<Env>;
