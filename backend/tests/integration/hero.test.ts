import { env } from 'cloudflare:workers';
import { expect, it } from 'vitest';
import { buildContextInput } from '../../src/agent/context-loader';
import { runAgentTurn } from '../../src/agent/orchestrator';
import { createCommitVerifiedTurn } from '../../src/agent/turn-persistence';
import type { ModelClient, ModelItem, ModelRequest, ModelResponse } from '../../src/domain/ports';
import { requestContext } from '../../src/config';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { createD1CustomerStatsRepo } from '../../src/repositories/customer.repo';
import { createD1HourlyRepo } from '../../src/repositories/hourly.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import { simulatePromotion } from '../../src/services/promotion-simulation';
import type { PromoResult } from '../../src/domain/promo';
import { seedDb } from '../helpers/seed-db';

function response(output: ModelItem[], outputText: string | null = null): ModelResponse {
  return { id: 'scripted', status: 'completed', output, outputText, refusal: null,
    usage: { inputTokens: 0, outputTokens: 0 } };
}

function call(id: string, name: string, args: object): ModelResponse {
  return response([{ type: 'function_call', call_id: id, name, arguments: JSON.stringify(args) }]);
}

function output(request: ModelRequest, callId: string): Record<string, unknown> {
  const item = request.input.find((entry) => entry.type === 'function_call_output' && entry.call_id === callId);
  return JSON.parse(String(item?.output)) as Record<string, unknown>;
}

function final(scenario: string): ModelResponse {
  return response([], JSON.stringify({ status: 'partial', explanation: 'Có thể xem xét kịch bản theo giả định.',
    metricRefs: [], recommendations: [{ text: 'Xem xét kịch bản này.', evidenceIds: [], scenarioRef: scenario }],
    followUpQuestion: null }));
}

function scripted(steps: Array<(request: ModelRequest) => ModelResponse>): ModelClient {
  let index = 0;
  return { async generate(request) { return steps[index++]!(request); } };
}

const promo = {
  mode: 'targeted_retention', evidence_ref: null, scenario_ref: null, discount_rate: 0.1,
  gross_margin_rate: null, cost_ratio: null, baseline_return_rate: null, redemption_rate: null,
  fixed_cost_vnd: null, duration_days: null, expected_purchase_count: null,
  merchant_provided_fields: [], illustrative_margin: false,
};

it('persists three seeded D1 hero turns and resolves margin without changing earlier scenarios', async () => {
  await seedDb();
  const ctx = requestContext({ DB: env.DB, DEMO_MERCHANT_ID: 'm_annhien',
    ARTIFACT_VERSION: 'snap-2026-11-30-v1', DEMO_DATA_AS_OF: '2026-11-30T17:00:00Z',
    OPENAI_MODEL: '', MAX_AGENT_ROUNDS: '5', MAX_TOOL_CALLS: '8', DEV_HARNESS: '1' }, 'demo-a');
  const contextRepo = createD1ContextRepo(env.DB, createD1MerchantRepo(env.DB));
  const deps = { contextRepo, commitVerifiedTurn: createCommitVerifiedTurn(contextRepo), buildContextInput,
    hourly: createD1HourlyRepo(env.DB), customers: createD1CustomerStatsRepo(env.DB) };
  const firstModel = scripted([
    () => call('cohort', 'customers_at_risk', { limit: 10, sort_by: null }),
    (request) => call('promo', 'simulate_promo', { ...promo,
      evidence_ref: (output(request, 'cohort').data as Record<string, unknown>).cohort_ref }),
    (request) => final(String((output(request, 'promo').data as Record<string, unknown>).scenario_ref)),
  ]);
  const first = await runAgentTurn(ctx, { conversationId: 'hero', clientRequestId: 'first',
    text: 'Thử giảm 10%.' }, { ...deps, model: firstModel });
  expect(first.persisted).toBe(true);
  const original = first.scenarioSnapshots[0] as { scenario: { scenarioId: string } };
  const originalId = original.scenario.scenarioId;
  const secondModel = scripted([
    () => call('updated', 'simulate_promo', { ...promo, mode: null, scenario_ref: originalId,
      discount_rate: null, cost_ratio: 0.7, merchant_provided_fields: ['cost_ratio'] }),
    (request) => final(String((output(request, 'updated').data as Record<string, unknown>).scenario_ref)),
  ]);
  const second = await runAgentTurn(ctx, { conversationId: 'hero', clientRequestId: 'second',
    text: 'Giá vốn khoảng 70% giá bán.' }, { ...deps, model: secondModel });
  expect(second.persisted).toBe(true);
  const updated = second.scenarioSnapshots[0] as { scenario: { scenarioId: string; previousScenarioId: string;
    params: { m: { value: number } } } };
  expect(updated.scenario.previousScenarioId).toBe(originalId);
  expect(updated.scenario.params.m.value).toBeCloseTo(0.3);
  const thirdModel = scripted([
    () => call('discount', 'simulate_promo', { ...promo, mode: null, scenario_ref: updated.scenario.scenarioId,
      discount_rate: 0.05, merchant_provided_fields: ['discount_rate'] }),
    (request) => final(String((output(request, 'discount').data as Record<string, unknown>).scenario_ref)),
  ]);
  const third = await runAgentTurn(ctx, { conversationId: 'hero', clientRequestId: 'third',
    text: 'Nếu giảm 5% thì sao?' }, { ...deps, model: thirdModel });
  expect(third.persisted).toBe(true);
  const history = await contextRepo.listHistory(ctx, 'hero');
  expect(history.messages).toHaveLength(6);
  expect(history.recommendations).toHaveLength(3);
  expect(history.assumptions.some((item) => item.scenarioId === originalId && item.parameter === 'm' &&
    item.resolvedByMessageId === second.userMessageId)).toBe(true);
  const saved = history.recommendations.find((item) => item.scenarioId === originalId)?.scenario as PromoResult;
  expect(saved.scenario.params.m).toMatchObject({ value: 0.5, source: 'assumed' });
  expect(saved.scenario.params.d.value).toBe(0.1);
  const latest = third.scenarioSnapshots[0] as PromoResult;
  expect(latest.scenario.params.d.value).toBe(0.05);
  const recalculated = simulatePromotion({ scenarioId: latest.scenario.scenarioId, mode: null,
    base: latest.scenario, evidence: null, overrides: {}, illustrativeMargin: false }, ctx);
  expect(latest.outputs.deltaVnd).toBe(recalculated.data?.outputs.deltaVnd);
}, 120_000);
