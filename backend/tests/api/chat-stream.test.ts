import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it } from 'vitest';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { createCommitVerifiedTurn } from '../../src/agent/turn-persistence';
import { chunkAnswerText, toChatTurnDTO } from '../../src/api/chat';
import {
  ApiErrorSchema,
  ChatStreamEventSchema,
  CreateConversationResponseSchema,
  type ChatStreamEvent,
} from '../../src/api/dto';
import { handleApiRequest } from '../../src/api/router';
import { sessionRequestContext } from '../../src/config';
import { ModelTransportError, type ModelItem, type ModelRequest, type ModelResponse, type TurnResult } from '../../src/domain/ports';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import worker, { type Env } from '../../src/worker';
import { seedDb } from '../helpers/seed-db';

const baseEnv: Env = {
  DB: env.DB,
  ARTIFACT_VERSION: 'snap-2026-11-30-v1',
  DEMO_DATA_AS_OF: '2026-11-30T17:00:00Z',
  DEMO_MERCHANT_ID: 'm_annhien',
  OPENAI_MODEL: 'gpt-6.1-terra',
  MAX_AGENT_ROUNDS: '5',
  MAX_TOOL_CALLS: '8',
  DEV_HARNESS: '0',
  SESSION_SECRET: 'test-session-secret-0123456789abcdef',
};

function extractCookiePair(setCookie: string | null): string {
  if (!setCookie) throw new Error('Missing Set-Cookie');
  return setCookie.split(';')[0]!;
}

async function createSession(customEnv: Env = baseEnv): Promise<{ cookie: string; sessionId: string }> {
  const res = await worker.fetch(
    new Request('http://localhost/api/session', {
      method: 'POST',
      headers: { Origin: 'http://localhost' },
    }),
    customEnv,
  );
  expect(res.status).toBe(200);
  const cookie = extractCookiePair(res.headers.get('Set-Cookie'));
  const sessionId = cookie.split('=')[1]!.split('.')[0]!;
  return { cookie, sessionId };
}

async function createConversation(cookie: string): Promise<string> {
  const res = await worker.fetch(
    new Request('http://localhost/api/conversations', {
      method: 'POST',
      headers: { Cookie: cookie, Origin: 'http://localhost', 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    }),
    baseEnv,
  );
  expect(res.status).toBe(200);
  return CreateConversationResponseSchema.parse(await res.json()).conversationId;
}

async function readSseEvents(res: Response): Promise<{ rawLines: string[]; events: ChatStreamEvent[] }> {
  const text = await res.text();
  const blocks = text.split('\n\n').map((b) => b.trim()).filter(Boolean);
  const rawLines: string[] = [];
  const events: ChatStreamEvent[] = [];
  for (const block of blocks) {
    expect(block.startsWith('data: ')).toBe(true);
    rawLines.push(block);
    const json = JSON.parse(block.slice(6));
    events.push(ChatStreamEventSchema.parse(json));
  }
  return { rawLines, events };
}

describe('Chat SSE stream & step DTO', () => {
  beforeAll(seedDb, 120_000);

  it('streams turn_started -> step(running/done)x2 -> checking -> answer_delta* -> final', async () => {
    const { cookie } = await createSession();
    const conversationId = await createConversation(cookie);

    const kpiArgs = {
      start_date: '2026-11-30',
      end_date_exclusive: '2026-12-01',
      group_by: 'hour',
      compare_with: 'none',
      hour_start: null,
      hour_end_exclusive: null,
    };
    const anomalyArgs = {
      target_date: '2026-11-30',
      metric: 'payment_value',
      lookback_weeks: null,
      hour_end_exclusive: null,
    };

    let callIndex = 0;
    const model = {
      async generate(req: ModelRequest): Promise<ModelResponse> {
        if (callIndex++ === 0) {
          const calls: ModelItem[] = [
            { type: 'function_call', call_id: 'step_kpi', name: 'get_kpis', arguments: JSON.stringify(kpiArgs) },
            { type: 'function_call', call_id: 'step_anom', name: 'detect_anomaly', arguments: JSON.stringify(anomalyArgs) },
          ];
          return {
            id: 'r1',
            status: 'completed',
            output: calls,
            outputText: null,
            refusal: null,
            usage: { inputTokens: 10, outputTokens: 10 },
          };
        }
        const kpiOut = JSON.parse(
          String(req.input.find((i) => i.type === 'function_call_output' && i.call_id === 'step_kpi')?.output),
        );
        const anomOut = JSON.parse(
          String(req.input.find((i) => i.type === 'function_call_output' && i.call_id === 'step_anom')?.output),
        );
        return {
          id: 'r2',
          status: 'completed',
          output: [],
          outputText: JSON.stringify({
            status: 'success',
            explanation:
              `Hôm nay 30/11 tiền khách trả đạt {{${kpiOut.evidence_id}.payment_value}}.\n` +
              `So với mức đối chiếu {{${anomOut.evidence_id}.baseline_median}}, hoạt động bán hàng bình thường.`,
            metricRefs: [],
            recommendations: [],
            followUpQuestion: null,
            suggestedQuestions: ['Khung giờ nào đông khách nhất?'],
          }),
          refusal: null,
          usage: { inputTokens: 20, outputTokens: 20 },
        };
      },
    };

    const res = await handleApiRequest(
      new Request(`http://localhost/api/conversations/${conversationId}/messages/stream`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientRequestId: crypto.randomUUID(),
          text: 'Hôm nay 30/11 bán thế nào, có gì bất thường không?',
        }),
      }),
      baseEnv,
      undefined,
      { model },
    );

    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/event-stream; charset=utf-8');
    expect(res.headers.get('Cache-Control')).toBe('no-cache, no-transform');
    expect(res.headers.get('X-Accel-Buffering')).toBe('no');

    const { rawLines, events } = await readSseEvents(res);
    expect(rawLines.length).toBeGreaterThan(5);
    expect(events[0]?.type).toBe('turn_started');

    const firstCheckingIdx = events.findIndex((e) => e.type === 'checking');
    const firstDeltaIdx = events.findIndex((e) => e.type === 'answer_delta');
    const finalIdx = events.findIndex((e) => e.type === 'final');

    expect(firstCheckingIdx).toBeGreaterThan(0);
    expect(firstDeltaIdx).toBeGreaterThan(firstCheckingIdx);
    expect(finalIdx).toBe(events.length - 1);

    const stepEvents = events.slice(1, firstCheckingIdx);
    expect(stepEvents.every((e) => e.type === 'step')).toBe(true);
    expect(stepEvents.filter((e) => e.type === 'step' && e.step.status === 'running')).toHaveLength(2);
    expect(stepEvents.filter((e) => e.type === 'step' && e.step.status === 'done')).toHaveLength(2);

    const deltas = events
      .filter((e): e is Extract<ChatStreamEvent, { type: 'answer_delta' }> => e.type === 'answer_delta')
      .map((e) => e.text);
    expect(deltas.length).toBeGreaterThan(1);

    const finalEvent = events[finalIdx] as Extract<ChatStreamEvent, { type: 'final' }>;
    expect(deltas.join('')).toBe(finalEvent.turn.answerText);
    expect(finalEvent.turn.steps).toHaveLength(2);
    expect(finalEvent.turn.steps.map((s) => s.toolName)).toEqual(['get_kpis', 'detect_anomaly']);
    expect(finalEvent.turn.steps.every((s) => s.status === 'done' && s.detail !== null)).toBe(true);
    expect(finalEvent.turn.persisted).toBe(true);
  });

  it('emits an error event with mapped code when the turn fails', async () => {
    const { cookie } = await createSession();
    const conversationId = await createConversation(cookie);

    const failingModel = createScriptedModelClient([
      new ModelTransportError('upstream down', false),
    ]);

    const res = await handleApiRequest(
      new Request(`http://localhost/api/conversations/${conversationId}/messages/stream`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientRequestId: crypto.randomUUID(),
          text: 'Hôm nay bán sao?',
        }),
      }),
      baseEnv,
      undefined,
      { model: failingModel },
    );

    expect(res.status).toBe(200);
    const { events } = await readSseEvents(res);
    expect(events[0]?.type).toBe('turn_started');
    const last = events.at(-1);
    expect(last).toMatchObject({
      type: 'error',
      code: 'UNAVAILABLE',
      retryable: true,
    });
    expect(events.some((e) => e.type === 'final')).toBe(false);
  });

  it('returns normal JSON 400 on invalid body and JSON 429 when rate limited before streaming', async () => {
    const { cookie } = await createSession();
    const conversationId = await createConversation(cookie);

    const badRes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${conversationId}/messages/stream`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clientRequestId: 'not-a-uuid', text: '' }),
      }),
      baseEnv,
    );
    expect(badRes.status).toBe(400);
    expect(badRes.headers.get('Content-Type')).toContain('application/json');
    expect(ApiErrorSchema.parse(await badRes.json()).errorCode).toBe('INVALID_INPUT');

    const limitedEnv: Env = { ...baseEnv, TURN_LIMIT_PER_SESSION_PER_HOUR: '1' };
    const firstNoModel = await worker.fetch(
      new Request(`http://localhost/api/conversations/${conversationId}/messages/stream`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clientRequestId: crypto.randomUUID(), text: 'Lượt 1' }),
      }),
      limitedEnv,
    );
    expect(firstNoModel.status).toBe(503);
    expect(ApiErrorSchema.parse(await firstNoModel.json()).errorCode).toBe('MODEL_NOT_CONFIGURED');

    const limitedRes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${conversationId}/messages/stream`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clientRequestId: crypto.randomUUID(), text: 'Lượt 2' }),
      }),
      limitedEnv,
    );
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get('Content-Type')).toContain('application/json');
    expect(ApiErrorSchema.parse(await limitedRes.json()).errorCode).toBe('RATE_LIMITED');
  });

  it('supports idempotent replay over SSE and handles client disconnect without breaking commit', async () => {
    const { cookie, sessionId } = await createSession();
    const ctx = sessionRequestContext(baseEnv, sessionId);
    const repo = createD1ContextRepo(env.DB, createD1MerchantRepo(env.DB));
    const commit = createCommitVerifiedTurn(repo);
    const convId = crypto.randomUUID();
    const reqId = crypto.randomUUID();

    await commit(
      ctx,
      { conversationId: convId, clientRequestId: reqId, text: 'Kiểm tra' },
      await repo.loadConversation(ctx, convId),
      {
        status: 'success',
        answerText: 'Đây là câu trả lời đã lưu từ trước.',
        followUpQuestion: null,
        suggestedQuestions: [],
        limitations: [],
        assumptions: [],
        evidence: [],
        referencedPriorEvidence: [],
        recommendations: [],
        trace: [],
        compactEvidence: [],
        usage: { modelCalls: 1, toolCalls: 0, inputTokens: 1, outputTokens: 1, latencyMs: 5 },
      },
    );

    const replayRes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${convId}/messages/stream`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: 'http://localhost', 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientRequestId: reqId, text: 'Kiểm tra' }),
      }),
      { ...baseEnv, OPENAI_API_KEY: 'unused-on-replay' },
    );
    expect(replayRes.status).toBe(200);
    const { events } = await readSseEvents(replayRes);
    expect(events[0]?.type).toBe('turn_started');
    const deltas = events
      .filter((e): e is Extract<ChatStreamEvent, { type: 'answer_delta' }> => e.type === 'answer_delta')
      .map((e) => e.text);
    expect(deltas.join('')).toBe('Đây là câu trả lời đã lưu từ trước.');
    expect(events.at(-1)?.type).toBe('final');

    // Client disconnects mid-stream -> turn still commits
    const disconnectConvId = crypto.randomUUID();
    const disconnectReqId = crypto.randomUUID();
    const disconnectRes = await handleApiRequest(
      new Request(`http://localhost/api/conversations/${disconnectConvId}/messages/stream`, {
        method: 'POST',
        headers: { Cookie: cookie, Origin: 'http://localhost', 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientRequestId: disconnectReqId, text: 'Xin chào' }),
      }),
      baseEnv,
      undefined,
      {
        model: createScriptedModelClient([
          {
            id: 'r',
            status: 'completed',
            output: [],
            outputText: JSON.stringify({
              status: 'success',
              explanation: 'Chào bạn, Moni sẵn sàng hỗ trợ cửa hàng hôm nay.',
              metricRefs: [],
              recommendations: [],
              followUpQuestion: null,
              suggestedQuestions: [],
            }),
            refusal: null,
            usage: { inputTokens: 1, outputTokens: 1 },
          },
        ]),
      },
    );
    await disconnectRes.body?.cancel();
    // Allow background turn commit to complete
    await new Promise((r) => setTimeout(r, 150));
    const committedAfterCancel = await repo.findCommittedTurn(ctx, disconnectConvId, disconnectReqId);
    expect(committedAfterCancel?.persisted).toBe(true);
  });

  it('computes steps from old trace entries without stored label and skips invalid tool names', () => {
    const oldTurn: TurnResult = {
      status: 'success',
      conversationId: 'conv-1',
      userMessageId: 'u1',
      assistantMessageId: 'a1',
      answerText: 'Tổng kết.',
      verifiedEvidence: [],
      scenarioSnapshots: [],
      assumptions: [],
      limitations: [],
      followUpQuestion: null,
      suggestedQuestions: [],
      trace: [
        {
          callId: 'c1',
          toolName: 'get_kpis',
          args: { start_date: '2026-11-24', end_date_exclusive: '2026-12-01', group_by: 'day' },
          evidenceId: 'ev1',
          status: 'success',
          errorCode: null,
          durationMs: 12,
          artifactVersion: 'v1',
          reusedFrom: null,
        },
        {
          callId: 'c2',
          toolName: 'unknown_tool',
          args: null,
          evidenceId: null,
          status: 'rejected',
          errorCode: 'UNKNOWN_TOOL',
          durationMs: 2,
          artifactVersion: 'v1',
          reusedFrom: null,
        },
        {
          callId: 'c3',
          toolName: 'detect_anomaly',
          args: { target_date: '2026-11-30' },
          evidenceId: null,
          status: 'rejected',
          errorCode: 'BUDGET_EXCEEDED',
          durationMs: 1,
          artifactVersion: 'v1',
          reusedFrom: null,
        },
      ],
      persisted: true,
      retryable: false,
      errorCode: null,
      usage: { modelCalls: 1, toolCalls: 3, inputTokens: 10, outputTokens: 10, latencyMs: 20 },
    };

    const dto = toChatTurnDTO(oldTurn, {
      requestId: 'req-1',
      dataAsOf: '2026-11-30T17:00:00Z',
      artifactVersion: 'v1',
    });

    expect(dto.steps).toEqual([
      {
        stepId: 'c1',
        toolName: 'get_kpis',
        label: 'Xem tiền khách trả qua MoMo theo ngày · 24/11–30/11',
        detail: null,
        status: 'done',
        durationMs: 12,
      },
      {
        stepId: 'c3',
        toolName: 'detect_anomaly',
        label: 'Kiểm tra ngày 30/11 có gì bất thường',
        detail: null,
        status: 'failed',
        durationMs: 1,
      },
    ]);
  });

  it('skips invalid onEvent shapes without breaking writeChain and still ends with final and closes', async () => {
    const { cookie } = await createSession();
    const conversationId = await createConversation(cookie);

    const res = await handleApiRequest(
      new Request(`http://localhost/api/conversations/${conversationId}/messages/stream`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientRequestId: crypto.randomUUID(),
          text: 'Kiểm tra sự kiện lỗi',
        }),
      }),
      baseEnv,
      undefined,
      {
        model: createScriptedModelClient([]),
        runTurn: async (_ctx, turnInput, deps) => {
          deps.onEvent?.({
            type: 'step',
            step: {
              stepId: 123 as unknown as string,
              toolName: 'get_kpis',
              label: 'Invalid step',
              detail: null,
              status: 'running',
              durationMs: null,
            },
          });
          deps.onEvent?.({ type: 'checking' });
          return {
            status: 'success',
            conversationId: turnInput.conversationId,
            userMessageId: 'u-1',
            assistantMessageId: 'a-1',
            answerText: 'Hoàn tất bình thường.',
            verifiedEvidence: [],
            scenarioSnapshots: [],
            assumptions: [],
            limitations: [],
            followUpQuestion: null,
            suggestedQuestions: [],
            trace: [],
            persisted: true,
            retryable: false,
            errorCode: null,
            usage: { modelCalls: 1, toolCalls: 0, inputTokens: 1, outputTokens: 1, latencyMs: 5 },
          };
        },
      },
    );

    expect(res.status).toBe(200);
    const { events } = await readSseEvents(res);
    expect(events.map((e) => e.type)).toEqual([
      'turn_started',
      'checking',
      'answer_delta',
      'answer_delta',
      'final',
    ]);
    const finalEvent = events.at(-1) as Extract<ChatStreamEvent, { type: 'final' }>;
    expect(finalEvent.turn.answerText).toBe('Hoàn tất bình thường.');
    const deltaText = events
      .filter((e): e is Extract<ChatStreamEvent, { type: 'answer_delta' }> => e.type === 'answer_delta')
      .map((e) => e.text)
      .join('');
    expect(deltaText).toBe('Hoàn tất bình thường.');
  });

  it('chunkAnswerText splits into ~2-4 word chunks preserving all whitespace and newlines', () => {
    const samples = [
      'Hôm nay quán thu 2.725.000 đ.\nCao nhất lúc 16:00–17:00 với 14 lần trả.',
      '  Một  hai   ba\n\nbốn năm sáu bảy  ',
      'Ngắn.',
      '',
    ];
    for (const sample of samples) {
      const chunks = chunkAnswerText(sample);
      expect(chunks.join('')).toBe(sample);
    }
  });
});
