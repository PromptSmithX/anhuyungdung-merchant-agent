import { describe, expect, it, vi } from 'vitest';
import { compactEvidence, createToolRegistry, projectedData, TOOL_DEFINITIONS } from '../../src/agent/tool-registry';
import { STORE_GUIDES } from '../../src/agent/store-guides';
import type { ConversationState } from '../../src/domain/ports';
import { ctx, fixture, merchant, row } from '../helpers/hourly-fixture';
import { customer, customerRepo } from '../helpers/customer-fixture';

function setup() {
  const state: ConversationState = {
    conversationId: 'c', exists: false, lastSequenceNo: 0, recentMessages: [], activeScenario: null,
    scenarios: [], unresolvedAssumptions: [], priorEvidence: [], merchant,
  };
  const hourly = fixture([
    { ...row('2026-11-30', 8, 400, 4), identifiedCount: 4, identifiedPaymentValue: 400 },
    row('2026-11-30', 9, 100, 1),
  ]);
  const getHourly = vi.spyOn(hourly, 'getHourly');
  const customers = customerRepo([customer()]);
  return {
    registry: createToolRegistry(ctx, state, { hourly, customers }, 'Giảm 10%, giá vốn 70%, chi phí 200 nghìn'),
    getHourly,
  };
}
const kpi = {
  start_date: '2026-11-30', end_date_exclusive: '2026-12-01', group_by: 'none', compare_with: 'none',
  hour_start: null, hour_end_exclusive: null,
};
const promo = {
  mode: 'targeted_retention', evidence_ref: null, scenario_ref: null, discount_rate: 0.1,
  gross_margin_rate: null, cost_ratio: 0.7, baseline_return_rate: null, redemption_rate: null,
  fixed_cost_vnd: null, duration_days: null, expected_purchase_count: null,
  merchant_provided_fields: ['discount_rate', 'cost_ratio'], illustrative_margin: false,
};

describe('tool registry', () => {
  it('advises the default anomaly lookback and its minimum baseline', () => {
    const description = TOOL_DEFINITIONS.find((tool) => tool.name === 'detect_anomaly')?.description;
    expect(description).toContain('null (default 8)');
    expect(description).toContain('below 6');
  });

  it('projects the leading contributing hour from anomaly evidence', () => {
    const evidence = {
      evidenceId: 'ev_a', toolName: 'detect_anomaly', toolVersion: 'v', merchantId: 'm',
      sessionId: 's', conversationId: 'c', artifactVersion: 'v', normalizedArgs: {}, createdAt: 'now',
      result: {
        status: 'success', data: {
          metric: 'payment_value', observed: 1000, baselineMedian: 2000, zScore: -4,
          relativeDifference: -0.5, direction: 'down',
          contributingHours: [{ label: '17:00–18:00', difference: -500 }],
        }, coverage: {}, limitations: [], assumptions: [],
      },
    } as unknown as Parameters<typeof compactEvidence>[0];
    expect(compactEvidence(evidence).keyValues).toMatchObject({
      observed: 1000, baseline_median: 2000, relative_difference: -0.5, z_score: -4,
      direction: 'down', top_contributing_hour: '17:00–18:00', top_contributing_hour_difference: -500,
    });
  });
  it('exposes five strict schemas without scope fields', () => {
    expect(TOOL_DEFINITIONS).toHaveLength(5);
    for (const tool of TOOL_DEFINITIONS) {
      expect(tool.strict).toBe(true);
      expect(tool.parameters.additionalProperties).toBe(false);
      expect(JSON.stringify(tool.parameters)).not.toContain('merchant_id');
    }
  });

  it('projects daily averages and identification coverage', async () => {
    const { registry } = setup();
    const result = await registry.execute('get_kpis', JSON.stringify(kpi));
    expect(result.output.data).toMatchObject({
      observed_days: 1, avg_payment_value_per_day: 500,
      avg_transaction_count_per_day: 5, identification_coverage: 0.8,
    });
  });

  it('memoizes concurrent identical requests and keeps one scoped evidence', async () => {
    const { registry, getHourly } = setup();
    const [first, second] = await Promise.all([
      registry.execute('get_kpis', JSON.stringify(kpi)), registry.execute('get_kpis', JSON.stringify(kpi)),
    ]);
    expect(getHourly).toHaveBeenCalledTimes(1);
    expect(first.evidence?.evidenceId).toMatch(/^ev_/);
    expect(second.reusedFrom).toBe(first.evidence?.evidenceId);
    expect(registry.evidence).toHaveLength(1);
  });

  it('rejects extra fields, malformed arguments and unknown tools', async () => {
    const { registry } = setup();
    const extra = await registry.execute('get_kpis', JSON.stringify({ ...kpi, merchant_id: 'other' }));
    const malformed = await registry.execute('get_kpis', '{');
    const unknown = await registry.execute('sql', '{}');
    expect(extra.output.errorCode).toBe('INVALID_ARGUMENTS');
    expect(malformed.output.errorCode).toBe('INVALID_ARGUMENTS');
    expect(unknown.output.errorCode).toBe('UNKNOWN_TOOL');
  });

  it('requires cohort evidence and creates distinct scenarios for different discounts', async () => {
    const { registry } = setup();
    const missing = await registry.execute('simulate_promo', JSON.stringify({
      ...promo, evidence_ref: 'invented',
    }));
    expect(missing.output.errorCode).toBe('MISSING_EVIDENCE');
    const cohort = await registry.execute('customers_at_risk', JSON.stringify({ limit: 10, sort_by: null }));
    const ref = cohort.evidence!.evidenceId;
    const first = await registry.execute('simulate_promo', JSON.stringify({ ...promo, evidence_ref: ref }));
    const second = await registry.execute('simulate_promo', JSON.stringify({
      ...promo, evidence_ref: ref, discount_rate: 0.15, merchant_provided_fields: ['cost_ratio'],
    }));
    const firstData = first.output.data as Record<string, unknown>;
    const secondData = second.output.data as Record<string, unknown>;
    expect(firstData.scenario_ref).not.toBe(secondData.scenario_ref);
    expect(first.evidence?.result.data).toMatchObject({
      scenario: { params: { N: { value: 1 }, A: { value: 100 }, m: { source: 'merchant_provided' } } },
    });
    expect(cohort.output.data).toMatchObject({
      cohort_payment_value: 400,
      window_days: 183,
      profile: { averagePaymentValue: 100, typicalCycleDays: 4 },
    });
  });

  it('uses complete KPI evidence for happy-hour baseline and memoizes identical simulations', async () => {
    const { registry } = setup();
    const result = await registry.execute('get_kpis', JSON.stringify(kpi));
    const args = {
      ...promo, mode: 'happy_hour', evidence_ref: result.evidence!.evidenceId,
      baseline_return_rate: null, redemption_rate: null, expected_purchase_count: 8,
    };
    const first = await registry.execute('simulate_promo', JSON.stringify(args));
    const second = await registry.execute('simulate_promo', JSON.stringify(args));
    expect(first.evidence?.result.data).toMatchObject({
      scenario: { params: { q0: { value: 35, rationale: expect.stringContaining('× 7 ngày') },
        A: { value: 100 } } },
    });
    expect(second.reusedFrom).toBe(first.evidence?.evidenceId);
  });

  it('scales the happy-hour baseline to the requested duration', async () => {
    const { registry } = setup();
    const result = await registry.execute('get_kpis', JSON.stringify(kpi));
    const simulation = await registry.execute('simulate_promo', JSON.stringify({
      ...promo, mode: 'happy_hour', evidence_ref: result.evidence!.evidenceId, duration_days: 3,
    }));
    expect(simulation.evidence?.result.data).toMatchObject({
      scenario: { params: { q0: { value: 15, rationale: expect.stringContaining('× 3 ngày') } } },
    });
  });

  it('does not accept missing hours as a zero baseline for happy hour', async () => {
    const { registry } = setup();
    const result = await registry.execute('get_kpis', JSON.stringify({ ...kpi, start_date: '2026-11-29' }));
    const simulation = await registry.execute('simulate_promo', JSON.stringify({
      ...promo, mode: 'happy_hour', evidence_ref: result.evidence!.evidenceId,
      baseline_return_rate: null, redemption_rate: null,
    }));
    expect(simulation.output.errorCode).toBe('MISSING_EVIDENCE');
  });

  it('accepts merchant-provided values expressed in words', async () => {
    const { registry } = setup();
    const result = await registry.execute('customers_at_risk', JSON.stringify({ limit: 10, sort_by: null }));
    const simulation = await registry.execute('simulate_promo', JSON.stringify({
      ...promo, evidence_ref: result.evidence!.evidenceId, fixed_cost_vnd: 200000,
      merchant_provided_fields: ['fixed_cost_vnd'],
    }));
    expect(simulation.output.errorCode).toBeUndefined();
    const data = simulation.evidence?.result.data as { scenario: { params: { F: unknown } } };
    expect(data.scenario.params.F).toMatchObject({
      value: 200000, source: 'merchant_provided',
    });
  });

  it('calls anomaly detection using trusted merchant scope', async () => {
    const { registry } = setup();
    const result = await registry.execute('detect_anomaly', JSON.stringify({
      target_date: '2026-11-30', metric: 'payment_value', lookback_weeks: 4, hour_end_exclusive: null,
    }));
    expect(result.evidence?.toolName).toBe('detect_anomaly');
    expect(result.evidence?.merchantId).toBe(ctx.merchantId);
  });

  it('reuses a verified prior scenario while changing only the requested parameter', async () => {
    const { registry } = setup();
    const cohortResult = await registry.execute('customers_at_risk', JSON.stringify({
      limit: 10, sort_by: null,
    }));
    const initial = await registry.execute('simulate_promo', JSON.stringify({
      ...promo, evidence_ref: cohortResult.evidence!.evidenceId,
    }));
    const priorPromo = initial.evidence!;
    const scenario = (priorPromo.result.data as { scenario: { scenarioId: string } }).scenario;
    const state: ConversationState = {
      conversationId: 'c', exists: true, lastSequenceNo: 2, recentMessages: [], activeScenario: null,
      unresolvedAssumptions: [], priorEvidence: [compactEvidence(priorPromo)], merchant,
      scenarios: [{
        recommendationId: 'r', conversationId: 'c', messageId: 'm', scenarioId: scenario.scenarioId,
        previousScenarioId: null, text: '', scenario, evidence: [compactEvidence(priorPromo)],
        formulaVersion: 'promo-formula-1', createdAt: ctx.snapshot.dataAsOf,
      }],
    };
    const next = createToolRegistry(ctx, state, { hourly: fixture([]), customers: customerRepo([]) });
    const updated = await next.execute('simulate_promo', JSON.stringify({
      ...promo, mode: null, evidence_ref: null, scenario_ref: scenario.scenarioId,
      discount_rate: 0.05, gross_margin_rate: null, cost_ratio: null, merchant_provided_fields: [],
    }));
    expect(updated.evidence?.result.data).toMatchObject({
      scenario: { previousScenarioId: scenario.scenarioId, params: { d: { value: 0.05 } } },
    });
    const updatedData = updated.evidence?.result.data as { scenario: { params: { m: { value: number } } } };
    expect(updatedData.scenario.params.m.value).toBeCloseTo(0.3);
    expect(next.referencedPriorEvidence).toHaveLength(1);
  });

  it('reads each store guide, exposes full content in projectedData, keeps keyValues small, and rejects invalid guides', async () => {
    const { registry, getHourly } = setup();
    for (const guideId of ['finance_perks', 'hkd_link', 'store_account'] as const) {
      const res = await registry.execute('read_store_guide', JSON.stringify({ guide: guideId }));
      expect(res.output.errorCode).toBeUndefined();
      expect(res.output.status).toBe('success');
      expect(res.output.data).toEqual({
        guide: guideId,
        title: STORE_GUIDES[guideId].title,
        content: STORE_GUIDES[guideId].content,
      });
      const evidence = res.evidence!;
      expect(compactEvidence(evidence).keyValues).toEqual({
        guide: guideId,
        title: STORE_GUIDES[guideId].title,
      });
      expect(projectedData(evidence)).toEqual({
        guide: guideId,
        title: STORE_GUIDES[guideId].title,
        content: STORE_GUIDES[guideId].content,
      });
    }
    const bad = await registry.execute('read_store_guide', JSON.stringify({ guide: 'not_a_guide' }));
    expect(bad.output.errorCode).toBe('INVALID_ARGUMENTS');
    expect(bad.evidence).toBeNull();
    expect(getHourly).not.toHaveBeenCalled();
  });
});
