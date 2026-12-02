import { env } from 'cloudflare:workers';
import { beforeEach, describe, expect, it } from 'vitest';
import { UiCardSchema } from '../../src/api/dto';
import { buildContextInput } from '../../src/agent/context-loader';
import { createScriptedModelClient } from '../../src/agent/model-client';
import { runAgentTurn } from '../../src/agent/orchestrator';
import { createCommitVerifiedTurn } from '../../src/agent/turn-persistence';
import { buildUiCards } from '../../src/agent/ui-cards';
import type { ServiceResult, ToolEvidence } from '../../src/domain/context';
import type { ModelItem, ModelRequest, ModelResponse } from '../../src/domain/ports';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import { detectAnomaly } from '../../src/services/anomaly-detection';
import { getCustomersAtRisk } from '../../src/services/customer-analytics';
import { getKpis } from '../../src/services/payment-analytics';
import { simulatePromotion } from '../../src/services/promotion-simulation';
import { customer, customerRepo } from '../helpers/customer-fixture';
import { ctx, fixture, merchant, row } from '../helpers/hourly-fixture';

function makeEvidence<T, C>(
  evidenceId: string,
  toolName: ToolEvidence['toolName'],
  normalizedArgs: Record<string, unknown>,
  result: ServiceResult<T, C>,
): ToolEvidence<T> {
  return {
    evidenceId,
    toolName,
    toolVersion: '1',
    merchantId: ctx.merchantId,
    sessionId: ctx.sessionId,
    conversationId: 'c',
    artifactVersion: ctx.snapshot.version,
    normalizedArgs,
    result: result as ServiceResult<T>,
    createdAt: ctx.snapshot.dataAsOf,
  };
}

describe('buildUiCards', () => {
  it('projects get_kpis(group_by=none) to a kpi card with comparable comparison', async () => {
    const hourly = fixture([
      row('2026-11-30', 8, 500, 5),
      row('2026-11-30', 9, 300, 3),
      row('2026-11-23', 8, 400, 4),
      row('2026-11-23', 9, 200, 2),
    ]);
    const res = await getKpis(
      ctx,
      {
        startDate: '2026-11-30',
        endDateExclusive: '2026-12-01',
        groupBy: 'none',
        compareWith: 'same_weekday_previous_week',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly, merchant },
    );
    const ev = makeEvidence('ev_kpi', 'get_kpis', { group_by: 'none' }, res);
    const cards = buildUiCards([ev]);
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.kind).toBe('kpi');
    if (card.kind === 'kpi') {
      expect(card.title).toBe('Tổng hợp kinh doanh 30/11');
      expect(card.totals.paymentValue).toBe(800);
      expect(card.totals.transactionCount).toBe(8);
      expect(card.comparison?.label).toBe('so với Thứ Hai tuần trước');
      expect(card.comparison?.paymentValueGrowthRate).toBeCloseTo(200 / 600);
    }
  });

  it('projects get_kpis(group_by=day) with max 31 bars and truncated=true when exceeding 31 days', async () => {
    const rows = Array.from({ length: 35 }, (_, i) => {
      const day = String(i + 1).padStart(2, '0');
      const date = i < 30 ? `2026-10-${day}` : `2026-11-${String(i - 29).padStart(2, '0')}`;
      return row(date, 8, (i + 1) * 1000, i + 1);
    });
    const res = await getKpis(
      ctx,
      {
        startDate: '2026-10-01',
        endDateExclusive: '2026-11-06',
        groupBy: 'day',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly: fixture(rows), merchant },
    );
    const ev = makeEvidence('ev_series', 'get_kpis', { group_by: 'day' }, res);
    const cards = buildUiCards([ev]);
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.kind).toBe('kpi_series');
    if (card.kind === 'kpi_series') {
      expect(card.title).toBe('Tiền khách trả qua MoMo theo ngày');
      expect(card.bars).toHaveLength(31);
      expect(card.truncated).toBe(true);
      expect(card.bars[0]?.key).toBe('2026-10-06');
      expect(card.bars.at(-1)?.key).toBe('2026-11-05');
      expect(card.bars.filter((b) => b.highlight === 'top')).toHaveLength(1);
    }
  });

  it('aggregates weekday_hour into per-hour totals and says so in title', async () => {
    const res = await getKpis(
      ctx,
      {
        startDate: '2026-11-23',
        endDateExclusive: '2026-11-30',
        groupBy: 'weekday_hour',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      {
        hourly: fixture([
          row('2026-11-23', 8, 1000, 1),
          row('2026-11-24', 8, 2000, 2),
          row('2026-11-23', 9, 500, 1),
        ]),
        merchant,
      },
    );
    const ev = makeEvidence('ev_wh', 'get_kpis', { group_by: 'weekday_hour' }, res);
    const cards = buildUiCards([ev]);
    expect(cards).toHaveLength(2);
    const card = cards[0]!;
    expect(card.kind).toBe('kpi_series');
    if (card.kind === 'kpi_series') {
      expect(card.groupBy).toBe('weekday_hour');
      expect(card.title).toBe('Tiền khách trả qua MoMo theo giờ (gộp các thứ)');
      expect(card.truncated).toBe(false);
      expect(card.bars).toEqual([
        { key: '08', label: '08:00–09:00', value: 3000, highlight: 'top' },
        { key: '09', label: '09:00–10:00', value: 500, highlight: 'bottom' },
      ]);
    }
    const heatmapCard = cards[1]!;
    expect(heatmapCard.kind).toBe('heatmap');
    expect(() => UiCardSchema.parse(heatmapCard)).not.toThrow();

    const hourRes = await getKpis(
      ctx,
      {
        startDate: '2026-11-23',
        endDateExclusive: '2026-11-30',
        groupBy: 'hour',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly: fixture([row('2026-11-23', 8, 1000, 1)]), merchant },
    );
    const hourCards = buildUiCards([makeEvidence('ev_hr', 'get_kpis', { group_by: 'hour' }, hourRes)]);
    expect(hourCards[0]?.title).toBe('Tiền khách trả qua MoMo theo giờ');

    const weekdayRes = await getKpis(
      ctx,
      {
        startDate: '2026-11-23',
        endDateExclusive: '2026-11-30',
        groupBy: 'weekday',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly: fixture([row('2026-11-23', 8, 1000, 1)]), merchant },
    );
    const weekdayCards = buildUiCards([makeEvidence('ev_wd', 'get_kpis', { group_by: 'weekday' }, weekdayRes)]);
    expect(weekdayCards[0]?.title).toBe('Tiền khách trả qua MoMo theo thứ');
  });

  it('builds a heatmap card with observed, zero and no_coverage cells, 0..1 intensity and peak', async () => {
    const customMerchant = { ...merchant, openingHour: 8, closingHour: 14 };
    // 2026-11-23 is Monday (isoWeekday 1), 2026-11-24 is Tuesday (isoWeekday 2).
    // Slot 08-11 on Monday: hours 8,9,10 all covered, total 600 -> avg 600 (peak, intensity 1)
    // Slot 11-14 on Monday: hours 11,12,13 all covered with 0 tx -> state 'zero', intensity 0
    // Slot 08-11 on Tuesday: hours 8,9,10 all covered, total 300 -> avg 300 (intensity 0.5)
    // Slot 11-14 on Tuesday: hour 13 missing -> state 'no_coverage', intensity null
    const hourly = fixture([
      row('2026-11-23', 8, 200, 1),
      row('2026-11-23', 9, 300, 1),
      row('2026-11-23', 10, 100, 1),
      row('2026-11-23', 11, 0, 0),
      row('2026-11-23', 12, 0, 0),
      row('2026-11-23', 13, 0, 0),
      row('2026-11-24', 8, 150, 1),
      row('2026-11-24', 9, 150, 1),
      row('2026-11-24', 10, 0, 0),
      row('2026-11-24', 11, 50, 1),
      row('2026-11-24', 12, 50, 1),
    ]);
    const res = await getKpis(
      ctx,
      {
        startDate: '2026-11-23',
        endDateExclusive: '2026-11-25',
        groupBy: 'weekday_hour',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly, merchant: customMerchant },
    );
    const ev = makeEvidence('ev_hm', 'get_kpis', { group_by: 'weekday_hour' }, res);
    const cards = buildUiCards([ev]);
    expect(cards).toHaveLength(2);
    const hm = cards.find((c) => c.kind === 'heatmap');
    expect(hm).toBeDefined();
    expect(() => UiCardSchema.parse(hm)).not.toThrow();
    if (hm?.kind === 'heatmap') {
      expect(hm.title).toBe('Biểu đồ Thứ × Giờ');
      expect(hm.data.rows.map((r) => r.label)).toEqual(['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']);
      expect(hm.data.columns).toEqual([
        { hourStart: 8, hourEndExclusive: 11, label: '08h–11h' },
        { hourStart: 11, hourEndExclusive: 14, label: '11h–14h' },
      ]);
      expect(hm.data.valueBasis).toBe('avg_payment_value_per_observed_day');
      expect(hm.data.peak).toEqual({ isoWeekday: 1, hourStart: 8 });

      const t2Morning = hm.data.cells.find((c) => c.isoWeekday === 1 && c.hourStart === 8);
      const t2Noon = hm.data.cells.find((c) => c.isoWeekday === 1 && c.hourStart === 11);
      const t3Morning = hm.data.cells.find((c) => c.isoWeekday === 2 && c.hourStart === 8);
      const t3Noon = hm.data.cells.find((c) => c.isoWeekday === 2 && c.hourStart === 11);
      expect(t2Morning).toMatchObject({ state: 'observed', observedDays: 1, paymentValue: 600, intensity: 1 });
      expect(t2Noon).toMatchObject({ state: 'zero', observedDays: 1, paymentValue: 0, intensity: 0 });
      expect(t3Morning).toMatchObject({ state: 'observed', observedDays: 1, paymentValue: 300, intensity: 0.5 });
      expect(t3Noon).toMatchObject({ state: 'no_coverage', observedDays: 0, intensity: null });
      for (const cell of hm.data.cells) {
        if (cell.intensity !== null) {
          expect(cell.intensity).toBeGreaterThanOrEqual(0);
          expect(cell.intensity).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('projects detect_anomaly(payment_value) to same_weekday sorted ascending and drops transaction_count', async () => {
    const dates = [
      '2026-10-05',
      '2026-10-12',
      '2026-10-19',
      '2026-10-26',
      '2026-11-02',
      '2026-11-09',
      '2026-11-16',
      '2026-11-23',
      '2026-11-30',
    ];
    const hourly = fixture(
      dates.flatMap((d, idx) => [row(d, 8, idx === 8 ? 50 : 100 + idx * 10, 1), row(d, 9, 100, 1)]),
    );
    const valRes = await detectAnomaly(
      ctx,
      { targetDate: '2026-11-30', metric: 'payment_value', lookbackWeeks: 8, hourEndExclusive: null },
      { hourly, merchant },
    );
    const cntRes = await detectAnomaly(
      ctx,
      { targetDate: '2026-11-30', metric: 'transaction_count', lookbackWeeks: 8, hourEndExclusive: null },
      { hourly, merchant },
    );
    const cards = buildUiCards([
      makeEvidence('ev_val', 'detect_anomaly', { metric: 'payment_value' }, valRes),
      makeEvidence('ev_cnt', 'detect_anomaly', { metric: 'transaction_count' }, cntRes),
    ]);
    expect(cards).toHaveLength(1);
    const card = cards[0]!;
    expect(card.kind).toBe('same_weekday');
    if (card.kind === 'same_weekday') {
      expect(card.data.weekdayLabel).toBe('Thứ Hai');
      expect(card.data.points).toHaveLength(9);
      expect(card.data.points.at(-1)).toMatchObject({ date: '2026-11-30', role: 'target' });
      const ordered = card.data.points.map((p) => p.date);
      expect(ordered).toEqual([...ordered].sort());
    }
  });

  it('projects customers_at_risk with up to 5 aliases only (no customerId) and simulate_promo', async () => {
    const custs = Array.from({ length: 7 }, (_, i) =>
      customer({ customerId: `secret_id_${i}`, displayAlias: `Khách #A${i}` }),
    );
    const atRiskRes = await getCustomersAtRisk(
      ctx,
      { limit: 10, sortBy: null },
      {
        customers: {
          ...customerRepo(custs),
          getCustomerTransactions: async () => [
            { transactionAt: '2026-11-20T01:00:00Z', amountVnd: 100_000 },
          ],
        },
        hourly: fixture([{ ...row('2026-11-30', 8, 400, 4), identifiedCount: 4, identifiedPaymentValue: 400 }]),
        merchant,
      },
    );
    const promoRes = simulatePromotion(
      {
        scenarioId: 'sc_1',
        mode: 'targeted_retention',
        base: null,
        evidence: { kind: 'cohort', evidenceId: 'ev_c', N: 7, A: 100000 },
        overrides: { d: { value: 0.1, source: 'merchant_provided', rationale: null } },
        illustrativeMargin: false,
      },
      ctx,
    );
    const cards = buildUiCards([
      makeEvidence('ev_c', 'customers_at_risk', {}, atRiskRes),
      makeEvidence('ev_p', 'simulate_promo', {}, promoRes),
    ]);
    expect(cards).toHaveLength(2);
    expect(cards[0]?.kind).toBe('at_risk_summary');
    if (cards[0]?.kind === 'at_risk_summary') {
      expect(cards[0].aliases).toHaveLength(5);
      expect(JSON.stringify(cards[0])).not.toContain('secret_id_');
      expect(cards[0].identificationCoverage).toBe(1);
      expect(cards[0].cohortPaymentValue).toBe(2800);
      expect(cards[0].windowDays).toBe(183);
      expect(cards[0].profile).toMatchObject({
        averagePaymentValue: 100,
        typicalCycleDays: 4,
      });
      expect(cards[0].profile?.recencyBands).toHaveLength(3);
      expect(cards[0].profile?.valueBands).toHaveLength(3);
      expect(cards[0].profile?.hourShare).toHaveLength(1);
    }
    expect(cards[1]?.kind).toBe('promo_scenario');
    if (cards[1]?.kind === 'promo_scenario') {
      expect(cards[1].title).toBe('Ưu đãi cho khách lâu chưa quay lại');
      expect(cards[1].view?.headline).toBe('Ưu đãi cho khách lâu chưa quay lại');
      expect(cards[1].view?.usesDefaults).toBe(true);
    }
    for (const c of cards) expect(UiCardSchema.safeParse(c).success).toBe(true);
  });

  it('builds promo_scenario view for happy_hour with slot from referenced get_kpis and attaches cardNotes as explanation', async () => {
    const hourly = fixture([
      row('2026-11-30', 14, 250_000, 5),
      row('2026-11-30', 15, 250_000, 5),
    ]);
    const kpiRes = await getKpis(
      ctx,
      {
        startDate: '2026-11-30',
        endDateExclusive: '2026-12-01',
        groupBy: 'none',
        compareWith: 'none',
        hourStart: 14,
        hourEndExclusive: 17,
      },
      { hourly, merchant: { ...merchant, openingHour: 6, closingHour: 21 } },
    );
    const promoRes = simulatePromotion(
      {
        scenarioId: 'sc_hh_card',
        mode: 'happy_hour',
        base: null,
        evidence: { kind: 'time_slot', evidenceId: 'ev_slot', q0: 70, A: 50000, slotLabel: '14:00–17:00' },
        overrides: {},
        illustrativeMargin: false,
      },
      ctx,
    );
    const cards = buildUiCards(
      [
        makeEvidence('ev_slot', 'get_kpis', { group_by: 'none' }, kpiRes),
        makeEvidence('ev_hh', 'simulate_promo', { evidence_ref: 'ev_slot' }, promoRes),
      ],
      undefined,
      new Map([['ev_slot', 'Khung 14h–17h đang vắng khách.']]),
    );
    expect(cards).toHaveLength(2);
    expect(cards[0]?.explanation).toBe('Khung 14h–17h đang vắng khách.');
    const promoCard = cards[1];
    expect(promoCard?.kind).toBe('promo_scenario');
    if (promoCard?.kind === 'promo_scenario') {
      expect(promoCard.explanation).toBeUndefined();
      expect(promoCard.title).toBe('Thử nghiệm Happy Hour');
      expect(promoCard.view?.planRows[0]).toEqual({ label: 'Khung giờ thử nghiệm', value: '14h–17h' });
      expect(promoCard.view?.periodLabel).toBe('Tính thử 7 ngày');
      expect(promoCard.view?.before).toEqual({
        label: 'Trước khuyến mại',
        amountVnd: 3500000,
        sub: '70 lượt · 0% giảm',
      });
      expect(promoCard.view?.after).toEqual({
        label: 'Sau khuyến mại',
        amountVnd: 4095000,
        sub: '91 lượt · giảm 10%',
      });
      expect(promoCard.view?.deltaGrossProfitVnd).toBe(70000);
    }
    for (const c of cards) expect(UiCardSchema.safeParse(c).success).toBe(true);
  });

  it('filters to referencedIds when non-empty, drops invalid/error evidence, and caps at 6 cards', async () => {
    const hourly = fixture([row('2026-11-30', 8, 500, 5), row('2026-11-30', 9, 100, 1)]);
    const kpiRes = await getKpis(
      ctx,
      {
        startDate: '2026-11-30',
        endDateExclusive: '2026-12-01',
        groupBy: 'none',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly, merchant },
    );
    const invalidRes = { ...kpiRes, data: null, status: 'error' as const, errorCode: 'DATA_ACCESS_ERROR' };
    const many = Array.from({ length: 8 }, (_, i) =>
      makeEvidence(`ev_${i}`, 'get_kpis', { group_by: 'none' }, kpiRes),
    );
    expect(buildUiCards([makeEvidence('ev_bad', 'get_kpis', {}, invalidRes), ...many])).toHaveLength(6);
    const filtered = buildUiCards(many, new Set(['ev_2', 'ev_5']));
    expect(filtered.map((c) => c.evidenceId)).toEqual(['ev_2', 'ev_5']);

    // weekday_hour emits 2 cards per item, still capped at 6 total
    const whRes = await getKpis(
      ctx,
      {
        startDate: '2026-11-30',
        endDateExclusive: '2026-12-01',
        groupBy: 'weekday_hour',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly, merchant },
    );
    const fourWh = Array.from({ length: 4 }, (_, i) =>
      makeEvidence(`ev_wh_${i}`, 'get_kpis', { group_by: 'weekday_hour' }, whRes),
    );
    expect(buildUiCards(fourWh)).toHaveLength(6);
  });
});

describe('uiCards persistence & replay', () => {
  beforeEach(async () => {
    await env.DB.batch([
      env.DB.prepare('DELETE FROM ai_assumption'),
      env.DB.prepare('DELETE FROM ai_recommendation'),
      env.DB.prepare('DELETE FROM ai_message'),
      env.DB.prepare('DELETE FROM ai_conversation'),
      env.DB.prepare('DELETE FROM dim_merchant'),
      env.DB.prepare('INSERT INTO dim_merchant VALUES (?, ?, ?, ?, ?, ?, ?, ?)').bind(
        'm',
        'Cửa hàng',
        'cafe',
        'Asia/Ho_Chi_Minh',
        8,
        10,
        '{}',
        'now',
      ),
    ]);
  });

  it('persists uiCards on TurnResult and contextSnapshot.turnResult for idempotent replay', async () => {
    const repo = createD1ContextRepo(env.DB, createD1MerchantRepo(env.DB));
    const steps: ModelResponse[] = [];
    const client = createScriptedModelClient(steps);
    const model = {
      generate(req: ModelRequest) {
        if (client.requests.length === 0) {
          steps.push({
            id: 'r1',
            status: 'completed',
            output: [
              {
                type: 'function_call',
                call_id: 'c1',
                name: 'get_kpis',
                arguments: JSON.stringify({
                  start_date: '2026-11-30',
                  end_date_exclusive: '2026-12-01',
                  group_by: 'none',
                  compare_with: 'none',
                  hour_start: null,
                  hour_end_exclusive: null,
                }),
              } satisfies ModelItem,
            ],
            outputText: null,
            refusal: null,
            usage: { inputTokens: 0, outputTokens: 0 },
          });
        } else {
          const outItem = req.input.find((i) => i.type === 'function_call_output');
          const evId = (JSON.parse(String(outItem?.output)) as { evidence_id: string }).evidence_id;
          steps.push({
            id: 'r2',
            status: 'completed',
            output: [],
            outputText: JSON.stringify({
              status: 'success',
              explanation: `Hôm nay bán {{${evId}.payment_value}}.`,
              metricRefs: [{ evidenceId: evId, metricKey: 'payment_value' }],
              recommendations: [],
              cardNotes: [{ evidenceId: evId, text: `Hôm nay bán được {{${evId}.payment_value}}.` }],
              followUpQuestion: null,
            }),
            refusal: null,
            usage: { inputTokens: 0, outputTokens: 0 },
          });
        }
        return client.generate(req);
      },
    };
    const result = await runAgentTurn(
      ctx,
      { conversationId: 'conv-ui', clientRequestId: 'req-ui-1', text: 'Hôm nay bán sao?' },
      {
        model,
        contextRepo: repo,
        buildContextInput,
        commitVerifiedTurn: createCommitVerifiedTurn(repo),
        hourly: fixture([row('2026-11-30', 8, 500, 5)]),
        customers: customerRepo([customer()]),
      },
    );
    expect(result.persisted).toBe(true);
    expect(result.uiCards).toHaveLength(1);
    expect(result.uiCards?.[0]?.kind).toBe('kpi');
    expect(result.uiCards?.[0]?.explanation).toBe('Hôm nay bán được 500 đ.');
    expect(result.answerText).toBe('Hôm nay bán 500 đ.');

    const replayed = await repo.findCommittedTurn(ctx, 'conv-ui', 'req-ui-1');
    expect(replayed?.uiCards).toEqual(result.uiCards);

    const history = await repo.listHistory(ctx, 'conv-ui');
    const assistantMsg = history.messages.find((m) => m.role === 'assistant');
    expect(assistantMsg?.contextSnapshot?.turnResult?.uiCards).toEqual(result.uiCards);
  });
});
