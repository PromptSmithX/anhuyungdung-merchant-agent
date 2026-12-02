import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it } from 'vitest';
import fixtures from '../../data/expected_fixtures.json';
import { requestContext } from '../../src/config';
import type { Env } from '../../src/worker';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import { createD1HourlyRepo } from '../../src/repositories/hourly.repo';
import { createD1CustomerStatsRepo } from '../../src/repositories/customer.repo';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { getKpis } from '../../src/services/payment-analytics';
import { getCustomersAtRisk } from '../../src/services/customer-analytics';
import { detectAnomaly } from '../../src/services/anomaly-detection';
import { simulatePromotion } from '../../src/services/promotion-simulation';
import { createToolRegistry } from '../../src/agent/tool-registry';
import { buildUiCards } from '../../src/agent/ui-cards';
import { UiCardSchema } from '../../src/api/dto';
import { seedDb } from '../helpers/seed-db';
import worker, { runTurn } from '../../src/worker';

const config = {
  DB: env.DB, ARTIFACT_VERSION: 'snap-2026-11-30-v1', DEMO_DATA_AS_OF: '2026-11-30T17:00:00Z',
  DEMO_MERCHANT_ID: 'm_annhien', OPENAI_MODEL: '', MAX_AGENT_ROUNDS: '5', MAX_TOOL_CALLS: '8',
  DEV_HARNESS: '1',
} satisfies Env;
const ctx = requestContext(config, 'demo-a');
const hourly = createD1HourlyRepo(env.DB);
const customers = createD1CustomerStatsRepo(env.DB);
const merchantRepo = createD1MerchantRepo(env.DB);
const contextRepo = createD1ContextRepo(env.DB, merchantRepo);

describe('seeded D1 integration', () => {
  beforeAll(seedDb, 120_000);

  it('reconciles snapshot, week, month and day KPI totals', async () => {
    const merchant = (await merchantRepo.getMerchant(ctx.merchantId))!;
    const windows = [
      ['2026-06-04', '2026-12-01', fixtures.totals.m_annhien],
      ['2026-11-23', '2026-11-30', fixtures.weeks['2026-11-23']],
      ['2026-11-01', '2026-12-01', fixtures.months['2026-11']],
      ['2026-11-30', '2026-12-01', fixtures.days['2026-11-30']],
    ] as const;
    for (const [startDate, endDateExclusive, expected] of windows) {
      const result = await getKpis(ctx, { startDate, endDateExclusive, groupBy: 'none',
        compareWith: 'none', hourStart: null, hourEndExclusive: null }, { hourly, merchant });
      expect(result.data?.totals.paymentValue).toBe(expected.payment_value);
      expect(result.data?.totals.transactionCount).toBe(expected.transaction_count);
      expect(result.artifactVersion).toBe(ctx.snapshot.version);
    }
  });

  it('matches direct KPI and cohort values with their tool adapters', async () => {
    const state = await contextRepo.loadConversation(ctx, 'parity');
    const registry = createToolRegistry(ctx, state, { hourly, customers });
    const kpiArgs = { start_date: '2026-11-23', end_date_exclusive: '2026-11-30',
      group_by: 'none', compare_with: 'none', hour_start: null, hour_end_exclusive: null };
    const kpi = await registry.execute('get_kpis', JSON.stringify(kpiArgs));
    const direct = await getKpis(ctx, { startDate: kpiArgs.start_date, endDateExclusive: kpiArgs.end_date_exclusive,
      groupBy: 'none', compareWith: 'none', hourStart: null, hourEndExclusive: null },
    { hourly, merchant: state.merchant });
    expect((kpi.output.data as Record<string, unknown>).payment_value).toBe(direct.data?.totals.paymentValue);
    const cohort = await registry.execute('customers_at_risk', JSON.stringify({ limit: 5, sort_by: null }));
    const directCohort = await getCustomersAtRisk(ctx, { limit: 5, sortBy: null },
      { hourly, customers, merchant: state.merchant });
    expect((cohort.output.data as Record<string, unknown>).N).toBe(directCohort.data?.atRiskCount);
    expect((cohort.output.data as Record<string, unknown>).A).toBe(directCohort.data?.referencePaymentValue);
    const cards = buildUiCards(registry.evidence);
    const atRiskCard = cards.find((c) => c.kind === 'at_risk_summary');
    expect(atRiskCard).toBeDefined();
    expect(UiCardSchema.safeParse(atRiskCard).success).toBe(true);
    if (atRiskCard?.kind === 'at_risk_summary') {
      expect(atRiskCard.windowDays).toBe(180);
      expect(atRiskCard.cohortPaymentValue).toBe(directCohort.data?.cohortPaymentTotal);
      expect(atRiskCard.profile?.hourShare).toHaveLength(5);
    }
  });

  it('detects seeded anomalies and leaves the ordinary day unflagged', async () => {
    const merchant = (await merchantRepo.getMerchant(ctx.merchantId))!;
    for (const [targetDate, flagged, direction] of [['2026-11-29', true, 'down'],
      ['2026-11-14', true, 'up'], ['2026-11-30', false, null]] as const) {
      const result = await detectAnomaly(ctx, { targetDate, metric: 'payment_value', lookbackWeeks: null,
        hourEndExclusive: null }, { hourly, merchant });
      expect(result.data?.isAnomaly).toBe(flagged);
      if (direction) expect(result.data?.direction).toBe(direction);
    }
  });

  it('keeps cohort totals independent of the display limit', async () => {
    const merchant = (await merchantRepo.getMerchant(ctx.merchantId))!;
    const small = await getCustomersAtRisk(ctx, { limit: 5, sortBy: null }, { hourly, customers, merchant });
    const large = await getCustomersAtRisk(ctx, { limit: 20, sortBy: null }, { hourly, customers, merchant });
    expect(small.data?.atRiskCount).toBe(fixtures.atRisk.at_risk_count);
    expect(small.data?.referencePaymentValue).toBe(fixtures.atRisk.reference_payment_value);
    expect(large.data?.atRiskCount).toBe(small.data?.atRiskCount);
    expect(large.data?.referencePaymentValue).toBe(small.data?.referencePaymentValue);
    expect(small.data?.profile.recencyBands.reduce((s, b) => s + b.count, 0)).toBe(small.data?.atRiskCount);
    expect(small.data?.profile.hourShare.reduce((s, b) => s + b.count, 0)).toBe(
      small.data?.cohortTransactionCount,
    );
    expect(small.data?.profile.valueBands.reduce((s, b) => s + b.count, 0)).toBe(
      small.data?.cohortTransactionCount,
    );
    expect(large.data?.profile).toEqual(small.data?.profile);
  });

  it('reads only the scoped merchant aggregates', async () => {
    const isolated = { ...ctx, merchantId: 'm_isolation' };
    const merchant = (await merchantRepo.getMerchant(isolated.merchantId))!;
    const result = await getKpis(isolated, { startDate: ctx.snapshot.startLocalDate,
      endDateExclusive: ctx.snapshot.endLocalDateExclusive, groupBy: 'none', compareWith: 'none',
      hourStart: null, hourEndExclusive: null }, { hourly, merchant });
    expect(result.data?.totals.paymentValue).toBe(fixtures.totals.m_isolation.payment_value);
    expect(result.data?.totals.transactionCount).toBe(fixtures.totals.m_isolation.transaction_count);
  });

  it('returns a clear error without a model and rejects nonlocal development requests', async () => {
    const result = await runTurn(config, 'demo-a', {
      conversationId: 'no-model', clientRequestId: 'request', text: 'Xin chào',
    });
    expect(result.errorCode).toBe('MODEL_NOT_CONFIGURED');
    expect(result.persisted).toBe(false);
    const request = new Request('http://example.com/dev/history?conversationId=no-model', {
      headers: { Host: 'example.com' },
    });
    const response = await worker.fetch(request, config);
    expect(response.status).toBe(404);
  });

  it('rejects snapshot configuration that disagrees with the manifest', () => {
    expect(() => requestContext({ ...config, ARTIFACT_VERSION: 'wrong' }, 'demo-a')).toThrow();
    expect(() => requestContext({ ...config, DEMO_DATA_AS_OF: 'wrong' }, 'demo-a')).toThrow();
  });

  it('runs all deterministic services with a model client that throws if called', async () => {
    let calls = 0;
    const model = { generate: async () => { calls++; throw new Error('Model must not be called'); } };
    const merchant = (await merchantRepo.getMerchant(ctx.merchantId))!;
    const deps = { hourly, customers, merchant, model };
    const kpi = await getKpis(ctx, { startDate: '2026-11-23', endDateExclusive: '2026-11-30',
      groupBy: 'none', compareWith: 'none', hourStart: null, hourEndExclusive: null }, deps);
    const anomaly = await detectAnomaly(ctx, { targetDate: '2026-11-29', metric: 'payment_value',
      lookbackWeeks: null, hourEndExclusive: null }, deps);
    const cohort = await getCustomersAtRisk(ctx, { limit: 5, sortBy: null }, deps);
    const simulation = simulatePromotion({ scenarioId: 'offline', mode: 'targeted_retention', base: null,
      evidence: { kind: 'cohort', evidenceId: 'cohort', N: cohort.data!.atRiskCount,
        A: cohort.data!.referencePaymentValue! }, overrides: {}, illustrativeMargin: false }, ctx);
    expect(kpi.data).not.toBeNull();
    expect(anomaly.data).not.toBeNull();
    expect(cohort.data).not.toBeNull();
    expect(simulation.data).not.toBeNull();
    expect(calls).toBe(0);
  });
});
