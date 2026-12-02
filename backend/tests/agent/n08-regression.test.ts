import { env } from 'cloudflare:workers';
import { beforeEach, describe, expect, it } from 'vitest';
import { buildContextInput } from '../../src/agent/context-loader';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn, type AgentDeps } from '../../src/agent/orchestrator';
import { createCommitVerifiedTurn } from '../../src/agent/turn-persistence';
import type { ModelClient, ModelItem, ModelRequest, ModelResponse } from '../../src/domain/ports';
import type { PromoResult } from '../../src/domain/promo';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import { customer, customerRepo } from '../helpers/customer-fixture';
import { ctx, fixture, row } from '../helpers/hourly-fixture';

function response(output: ModelItem[], outputText: string | null = null): ModelResponse {
  return {
    id: 'response',
    status: 'completed',
    output,
    outputText,
    refusal: null,
    usage: { inputTokens: 0, outputTokens: 0 },
  };
}

function call(callId: string, name: string, args: object): ModelItem {
  return { type: 'function_call', call_id: callId, name, arguments: JSON.stringify(args) };
}

function toolOutput(request: ModelRequest, callId: string): Record<string, unknown> {
  const item = request.input.find(
    (entry) => entry.type === 'function_call_output' && entry.call_id === callId,
  );
  return JSON.parse(String(item?.output)) as Record<string, unknown>;
}

function scripted(handler: (request: ModelRequest, index: number) => ModelResponse): ModelClient {
  const steps: ModelResponse[] = [];
  const client = createScriptedModelClient(steps);
  return {
    generate(request) {
      steps.push(handler(request, client.requests.length));
      return client.generate(request);
    },
  };
}

const basePromoArgs = {
  mode: 'targeted_retention',
  evidence_ref: null,
  scenario_ref: null,
  discount_rate: 0.08,
  gross_margin_rate: null,
  cost_ratio: null,
  baseline_return_rate: null,
  redemption_rate: null,
  fixed_cost_vnd: null,
  duration_days: null,
  expected_purchase_count: null,
  merchant_provided_fields: ['discount_rate'],
  illustrative_margin: false,
};

function makeDeps() {
  const contextRepo = createD1ContextRepo(env.DB, createD1MerchantRepo(env.DB));
  return {
    contextRepo,
    common: {
      contextRepo,
      commitVerifiedTurn: createCommitVerifiedTurn(contextRepo),
      buildContextInput,
      customers: customerRepo([customer()]),
      hourly: fixture([
        { ...row('2026-11-30', 8, 400, 4), identifiedCount: 4, identifiedPaymentValue: 400 },
        row('2026-11-30', 9, 100, 1),
      ]),
    },
  };
}

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM ai_assumption'),
    env.DB.prepare('DELETE FROM ai_recommendation'),
    env.DB.prepare('DELETE FROM ai_message'),
    env.DB.prepare('DELETE FROM ai_conversation'),
    env.DB.prepare('DELETE FROM dim_merchant'),
    env.DB.prepare(
      'INSERT INTO dim_merchant VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
    ).bind('m', 'Cửa hàng', 'cafe', 'Asia/Ho_Chi_Minh', 8, 10, '{}', 'now'),
  ]);
});

describe('N07 -> N08 partial scenario follow-up patching', () => {
  it('patches a partial targeted_retention scenario (no recommendations in turn 1 draft) with 1 tool call', async () => {
    const { contextRepo, common } = makeDeps();
    let firstScenarioId = '';
    let firstPromoEvidenceId = '';

    // Turn 1 (N07): model calls customers_at_risk + simulate_promo (d=0.08, no m -> partial)
    // and replies with metricRefs only (recommendations: []).
    const turn1Model = scripted((request, index) => {
      if (index === 0) {
        return response([call('cohort', 'customers_at_risk', { limit: null, sort_by: null })]);
      }
      if (index === 1) {
        const cohortData = toolOutput(request, 'cohort').data as Record<string, unknown>;
        return response([
          call('promo', 'simulate_promo', { ...basePromoArgs, evidence_ref: cohortData.cohort_ref }),
        ]);
      }
      const promoOut = toolOutput(request, 'promo');
      firstPromoEvidenceId = String(promoOut.evidence_id);
      firstScenarioId = String((promoOut.data as Record<string, unknown>).scenario_ref);
      return response(
        [],
        JSON.stringify({
          status: 'partial',
          explanation: `Với mức giảm 8%, biên tối thiểu là {{${firstPromoEvidenceId}.m_min}}.`,
          metricRefs: [{ evidenceId: firstPromoEvidenceId, metricKey: 'm_min' }],
          recommendations: [],
          followUpQuestion: 'Biên lãi gộp hiện tại của tiệm là bao nhiêu?',
        }),
      );
    });

    const t1 = await runAgentTurn(
      ctx,
      {
        conversationId: 'n08-repro',
        clientRequestId: 'req-1',
        text: 'Nếu chỉ giảm 8% cho nhóm khách lâu chưa quay lại thì biên lãi tối thiểu cần bao nhiêu?',
      },
      { ...common, model: turn1Model } satisfies AgentDeps,
    );
    expect(t1.persisted).toBe(true);
    expect(t1.status).toBe('partial');

    // Verify turn 1 persisted the partial scenario in D1
    const stateAfterT1 = await contextRepo.loadConversation(ctx, 'n08-repro');
    expect(stateAfterT1.scenarios.some((s) => s.scenarioId === firstScenarioId)).toBe(true);
    expect(stateAfterT1.activeScenario?.scenarioId).toBe(firstScenarioId);

    // Turn 2 (N08): "Giá vốn của tiệm khoảng 55% thì sao?" -> patches via scenario_ref in 1 tool call
    const turn2Model = scripted((request, index) => {
      if (index === 0) {
        return response([
          call('patch', 'simulate_promo', {
            ...basePromoArgs,
            mode: null,
            evidence_ref: null,
            scenario_ref: firstScenarioId,
            discount_rate: null,
            cost_ratio: 0.55,
            merchant_provided_fields: ['cost_ratio'],
          }),
        ]);
      }
      const patchedOut = toolOutput(request, 'patch');
      expect(patchedOut.errorCode).toBeUndefined();
      const evId = String(patchedOut.evidence_id);
      const scId = String((patchedOut.data as Record<string, unknown>).scenario_ref);
      return response(
        [],
        JSON.stringify({
          status: 'success',
          explanation: `Với giá vốn 55%, chênh lệch mô phỏng là {{${evId}.delta_vnd}}.`,
          metricRefs: [{ evidenceId: evId, metricKey: 'delta_vnd' }],
          recommendations: [{ text: 'Cân nhắc thử nghiệm.', evidenceIds: [evId], scenarioRef: scId }],
          followUpQuestion: null,
        }),
      );
    });

    const t2 = await runAgentTurn(
      ctx,
      {
        conversationId: 'n08-repro',
        clientRequestId: 'req-2',
        text: 'Giá vốn của tiệm khoảng 55% thì sao?',
      },
      { ...common, model: turn2Model } satisfies AgentDeps,
    );

    expect(t2.persisted).toBe(true);
    expect(t2.trace).toHaveLength(1);
    expect(t2.trace[0]?.status).toBe('success');
    const patched = t2.scenarioSnapshots[0] as PromoResult;
    expect(patched.scenario.previousScenarioId).toBe(firstScenarioId);
    expect(patched.scenario.params.d.value).toBe(0.08);
    expect(patched.scenario.params.d.source).toBe('merchant_provided');
    expect(patched.scenario.params.m.value).toBeCloseTo(0.45);
    expect(patched.scenario.params.m.source).toBe('merchant_provided');

    // Old scenario snapshot in history remains immutable (m is still the 0.5 assumed default)
    const history = await contextRepo.listHistory(ctx, 'n08-repro');
    const oldStored = history.recommendations.find((r) => r.scenarioId === firstScenarioId);
    const oldPromo = oldStored?.scenario as PromoResult;
    expect(oldPromo.scenario.params.m).toMatchObject({ value: 0.5, source: 'assumed' });
    expect(oldPromo.scenario.params.d.value).toBe(0.08);
    expect(oldPromo.scenario.params.d.source).toBe('merchant_provided');

    // Reload history & patch a third time (e.g. happy/discount change)
    const turn3Model = scripted((request, index) => {
      if (index === 0) {
        return response([
          call('patch2', 'simulate_promo', {
            ...basePromoArgs,
            mode: null,
            evidence_ref: null,
            scenario_ref: patched.scenario.scenarioId,
            discount_rate: 0.05,
            merchant_provided_fields: ['discount_rate'],
          }),
        ]);
      }
      const out = toolOutput(request, 'patch2');
      const evId = String(out.evidence_id);
      const scId = String((out.data as Record<string, unknown>).scenario_ref);
      return response(
        [],
        JSON.stringify({
          status: 'success',
          explanation: `Nếu giảm 5%, chênh lệch là {{${evId}.delta_vnd}}.`,
          metricRefs: [{ evidenceId: evId, metricKey: 'delta_vnd' }],
          recommendations: [{ text: 'Thử mức 5%.', evidenceIds: [evId], scenarioRef: scId }],
          followUpQuestion: null,
        }),
      );
    });

    const t3 = await runAgentTurn(
      ctx,
      {
        conversationId: 'n08-repro',
        clientRequestId: 'req-3',
        text: 'Nếu giảm 5% thì sao?',
      },
      { ...common, model: turn3Model } satisfies AgentDeps,
    );
    expect(t3.persisted).toBe(true);
    const patched2 = t3.scenarioSnapshots[0] as PromoResult;
    expect(patched2.scenario.previousScenarioId).toBe(patched.scenario.scenarioId);
    expect(patched2.scenario.params.d.value).toBe(0.05);
    expect(patched2.scenario.params.m.value).toBeCloseTo(0.45);
    expect(patched2.scenario.params.m.source).toBe('merchant_provided');
  });

  it('patches a partial happy_hour scenario via evidenceId and preserves source labels', async () => {
    const { common } = makeDeps();
    let promoEvId = '';
    let promoScenarioId = '';

    const turn1Model = scripted((request, index) => {
      if (index === 0) {
        return response([
          call('kpi', 'get_kpis', {
            start_date: '2026-11-30',
            end_date_exclusive: '2026-12-01',
            group_by: 'none',
            compare_with: 'none',
            hour_start: null,
            hour_end_exclusive: null,
          }),
        ]);
      }
      if (index === 1) {
        const kpiEvId = String(toolOutput(request, 'kpi').evidence_id);
        return response([
          call('promo', 'simulate_promo', {
            ...basePromoArgs,
            mode: 'happy_hour',
            evidence_ref: kpiEvId,
            discount_rate: 0.1,
            expected_purchase_count: 45,
            merchant_provided_fields: ['discount_rate'],
          }),
        ]);
      }
      const promoOut = toolOutput(request, 'promo');
      promoEvId = String(promoOut.evidence_id);
      promoScenarioId = String((promoOut.data as Record<string, unknown>).scenario_ref);
      return response(
        [],
        JSON.stringify({
          status: 'partial',
          explanation: `Với mức giảm 10%, biên tối thiểu là {{${promoEvId}.m_min}}.`,
          metricRefs: [{ evidenceId: promoEvId, metricKey: 'm_min' }],
          recommendations: [],
          followUpQuestion: null,
        }),
      );
    });

    const t1 = await runAgentTurn(
      ctx,
      { conversationId: 'hh-repro', clientRequestId: 'req-1', text: 'Happy hour giảm 10%' },
      { ...common, model: turn1Model } satisfies AgentDeps,
    );
    expect(t1.persisted).toBe(true);
    expect(t1.status).toBe('partial');

    const turn2Model = scripted((request, index) => {
      if (index === 0) {
        // Model passes the evidenceId instead of scenarioId as scenario_ref
        return response([
          call('patch', 'simulate_promo', {
            ...basePromoArgs,
            mode: null,
            evidence_ref: null,
            scenario_ref: promoEvId,
            discount_rate: null,
            cost_ratio: 0.55,
            merchant_provided_fields: ['cost_ratio'],
          }),
        ]);
      }
      const out = toolOutput(request, 'patch');
      const evId = String(out.evidence_id);
      const scId = String((out.data as Record<string, unknown>).scenario_ref);
      return response(
        [],
        JSON.stringify({
          status: 'success',
          explanation: `Chênh lệch mô phỏng là {{${evId}.delta_vnd}}.`,
          metricRefs: [{ evidenceId: evId, metricKey: 'delta_vnd' }],
          recommendations: [{ text: 'Xem xét khung giờ.', evidenceIds: [evId], scenarioRef: scId }],
          followUpQuestion: null,
        }),
      );
    });

    const t2 = await runAgentTurn(
      ctx,
      { conversationId: 'hh-repro', clientRequestId: 'req-2', text: 'Giá vốn 55%' },
      { ...common, model: turn2Model } satisfies AgentDeps,
    );
    expect(t2.persisted).toBe(true);
    const patched = t2.scenarioSnapshots[0] as PromoResult;
    expect(patched.scenario.previousScenarioId).toBe(promoScenarioId);
    expect(patched.scenario.mode).toBe('happy_hour');
    expect(patched.scenario.params.d.value).toBe(0.1);
    expect(patched.scenario.params.d.source).toBe('merchant_provided');
    expect(patched.scenario.params.m.value).toBeCloseTo(0.45);
    expect(patched.scenario.params.m.source).toBe('merchant_provided');
  });

  it('drops stale limitation from a rejected sibling call when a later call for the same tool succeeds', async () => {
    const { common } = makeDeps();
    const model = scripted((request, index) => {
      if (index === 0) {
        // Round 1: simulate_promo with nonexistent scenario_ref -> rejected MISSING_EVIDENCE
        return response([
          call('bad', 'simulate_promo', {
            ...basePromoArgs,
            scenario_ref: 'nonexistent-scenario',
          }),
          call('cohort', 'customers_at_risk', { limit: null, sort_by: null }),
        ]);
      }
      if (index === 1) {
        // Round 2: simulate_promo succeeds with cohort evidence
        const cohortRef = (toolOutput(request, 'cohort').data as Record<string, unknown>).cohort_ref;
        return response([
          call('good', 'simulate_promo', {
            ...basePromoArgs,
            evidence_ref: cohortRef,
            cost_ratio: 0.55,
            merchant_provided_fields: ['discount_rate', 'cost_ratio'],
          }),
        ]);
      }
      const out = toolOutput(request, 'good');
      const evId = String(out.evidence_id);
      const scId = String((out.data as Record<string, unknown>).scenario_ref);
      return response(
        [],
        JSON.stringify({
          status: 'success',
          explanation: `Chênh lệch là {{${evId}.delta_vnd}}.`,
          metricRefs: [{ evidenceId: evId, metricKey: 'delta_vnd' }],
          recommendations: [{ text: 'Xem xét.', evidenceIds: [evId], scenarioRef: scId }],
          followUpQuestion: null,
        }),
      );
    });

    const res = await runAgentTurn(
      ctx,
      { conversationId: 'sibling-lim', clientRequestId: 'req-1', text: 'Giảm 8%, giá vốn 55%' },
      { ...common, model } satisfies AgentDeps,
    );
    expect(res.persisted).toBe(true);
    expect(res.limitations.join(' ')).not.toContain('Một phần phân tích chưa thực hiện được');
  });
});
