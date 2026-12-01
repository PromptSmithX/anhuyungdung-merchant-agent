import { describe, it, expect, vi } from 'vitest';
import { getKpis, type KpiInput } from '../../src/services/payment-analytics';
import { getPeriodPresets } from '../../src/domain/periods';
import { ctx, merchant, row, fixture } from '../helpers/hourly-fixture';
const input: KpiInput = {
  startDate: '2026-11-29',
  endDateExclusive: '2026-12-01',
  groupBy: 'day',
  compareWith: 'none',
  hourStart: null,
  hourEndExclusive: null,
};
describe('KPI', () => {
  const groupedRows = [
    row('2026-11-29', 8, 100, 1),
    row('2026-11-29', 9, 900, 9),
    row('2026-11-30', 8, 0, 0),
    row('2026-11-30', 9, 900, 1),
    row('2026-12-01', 8, 9000),
  ];
  const comparisonRows = [
    row('2026-11-29', 8, 0, 0),
    row('2026-11-29', 9, 7),
    row('2026-11-30', 8, 10),
    row('2026-11-30', 9, 20),
  ];

  it('groups days with local labels', async () => {
    const result = await getKpis(ctx, input, { merchant, hourly: fixture(groupedRows) });
    expect(result.data?.series.map((bucket) => bucket.label)).toEqual(['CN 29/11', 'T2 30/11']);
    expect(result.data?.series[0]?.averagePaymentValue).toBe(100);
  });
  it('computes the transaction-weighted average across days', async () => {
    const result = await getKpis(ctx, input, { merchant, hourly: fixture(groupedRows) });
    expect(result.data?.totals).toMatchObject({
      paymentValue: 1900,
      transactionCount: 11,
      averagePaymentValue: 1900 / 11,
    });
  });
  it('groups ISO weekdays and computes observed-day averages', async () => {
    const rows = [row('2026-11-23', 8, 100, 2), row('2026-11-30', 8, 300, 4)];
    const result = await getKpis(ctx, { ...input, startDate: '2026-11-23', groupBy: 'weekday' },
      { merchant, hourly: fixture(rows) });
    expect(result.data?.series).toHaveLength(7);
    expect(result.data?.series[0]).toMatchObject({
      label: 'Thứ Hai', isoWeekday: 1, observedDays: 2, paymentValue: 400,
      avgPaymentValuePerObservedDay: 200, avgTransactionCountPerObservedDay: 3,
    });
    expect(result.data?.totals).toMatchObject({
      observedDays: 2, avgPaymentValuePerObservedDay: 200, avgTransactionCountPerObservedDay: 3,
    });
  });

  it('returns identification coverage and null for no transactions', async () => {
    const identified = { ...row('2026-11-30', 8, 500, 5), identifiedCount: 3 };
    const result = await getKpis(ctx, input, { merchant, hourly: fixture([identified]) });
    expect(result.data?.totals.identificationCoverage).toBe(0.6);
    const empty = await getKpis(ctx, input, { merchant, hourly: fixture([]) });
    expect(empty.data?.totals.identificationCoverage).toBeNull();
  });

  it('calculates growth with a few unmatched hours and reports the gaps', async () => {
    const rows = [];
    for (let offset = 0; offset < 60; offset++) {
      const date = new Date(Date.UTC(2026, 9, 2 + offset)).toISOString().slice(0, 10);
      for (let hour = 0; hour < 12; hour++) {
        if (offset === 0 && hour < 3) continue;
        rows.push(row(date, hour, offset < 30 ? 100 : 200));
      }
    }
    const result = await getKpis(ctx, {
      ...input, startDate: '2026-11-01', endDateExclusive: '2026-12-01',
      groupBy: 'none', compareWith: 'previous_period',
    }, { merchant: { ...merchant, openingHour: 0, closingHour: 12 }, hourly: fixture(rows) });
    expect(result.data?.comparison).toMatchObject({
      comparable: true, bucketsCompared: 357, bucketsDropped: 3, growthRate: { paymentValue: 1 },
    });
    expect(result.limitations.join(' ')).toContain('3 giờ');
  });

  it('excludes rows on the end date', async () => {
    const result = await getKpis(ctx, input, { merchant, hourly: fixture(groupedRows) });
    expect(result.data?.totals.paymentValue).toBe(1900);
  });
  it('groups hours with per-observed-day averages', async () => {
    const result = await getKpis(
      ctx,
      { ...input, groupBy: 'hour' },
      { merchant, hourly: fixture(groupedRows) },
    );
    expect(result.data?.series[0]).toMatchObject({
      paymentValue: 100,
      observedDays: 2,
      avgPaymentValuePerObservedDay: 50,
    });
  });
  it('runs KPI analysis without calling fetch', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    try {
      await getKpis(ctx, input, { merchant, hourly: fixture(groupedRows) });
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      fetch.mockRestore();
    }
  });
  it('counts a zero row as observed and a missing row as a coverage gap', async () => {
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-11-30' },
      { merchant, hourly: fixture([row('2026-11-30', 8, 0, 0)]) },
    );
    expect(result.status).toBe('partial');
    expect(result.coverage).toMatchObject({ observedHours: 1, missingHours: 1 });
  });
  it('returns a null average when transaction count is zero', async () => {
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-11-30' },
      { merchant, hourly: fixture([row('2026-11-30', 8, 0, 0)]) },
    );
    expect(result.data?.totals.averagePaymentValue).toBeNull();
  });
  it('rejects periods longer than 180 days', async () => {
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-01-01' },
      { merchant, hourly: fixture([]) },
    );
    expect(result.errorCode).toBe('PERIOD_TOO_LONG');
  });
  it('returns null growth and an absolute difference for a zero baseline', async () => {
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-11-30', hourEndExclusive: 9, compareWith: 'previous_period' },
      { merchant, hourly: fixture(comparisonRows) },
    );
    expect(result.data?.comparison).toMatchObject({
      comparable: true,
      bucketsCompared: 1,
      absoluteDifference: { paymentValue: 10 },
      growthRate: { paymentValue: null },
    });
  });
  it('compares only hours observed in both periods', async () => {
    const data = comparisonRows.filter((r) => !(r.localDate === '2026-11-29' && r.localHour === 9));
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-11-30', compareWith: 'previous_period' },
      { merchant, hourly: fixture(data) },
    );
    expect(result.data?.comparison).toMatchObject({
      comparable: false,
      bucketsCompared: 1,
      bucketsDropped: 1,
      absoluteDifference: { paymentValue: 10 },
    });
  });

  it('groups weekday and hour using observed days as the denominator', async () => {
    const data = [row('2026-11-23', 8, 100, 2), row('2026-11-30', 8, 300, 3)];
    const result = await getKpis(
      ctx,
      {
        ...input,
        startDate: '2026-11-23',
        groupBy: 'weekday_hour',
      },
      { merchant, hourly: fixture(data) },
    );
    expect(result.data?.series.find((b) => b.key === '1-08')).toMatchObject({
      label: 'T2 08:00\u201309:00',
      paymentValue: 400,
      transactionCount: 5,
      observedDays: 2,
      avgPaymentValuePerObservedDay: 200,
      avgTransactionCountPerObservedDay: 2.5,
    });
  });
  it('selects highlights only from observed buckets', async () => {
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-11-30', groupBy: 'hour' },
      { merchant, hourly: fixture([row('2026-11-30', 8, 10)]) },
    );
    expect(result.data?.highlights.top.map((b) => b.key)).toEqual(['08']);
    expect(result.data?.highlights.bottom.map((b) => b.key)).toEqual(['08']);
  });
  it('reports a fully outside window as insufficient data', async () => {
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-12-01', endDateExclusive: '2026-12-02' },
      { merchant, hourly: fixture([]) },
    );
    expect(result).toMatchObject({ status: 'insufficient_data', errorCode: 'OUT_OF_SNAPSHOT' });
  });
  it('reports the effective clipped window as partial', async () => {
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-05-31', endDateExclusive: '2026-06-02' },
      { merchant, hourly: fixture([]) },
    );
    expect(result.status).toBe('partial');
    expect(result.data?.effectiveWindow).toEqual({
      startLocalDate: '2026-06-01',
      endLocalDateExclusive: '2026-06-02',
    });
  });
  it('shifts the same-weekday comparison window by seven days', async () => {
    const result = await getKpis(
      ctx,
      { ...input, compareWith: 'same_weekday_previous_week' },
      { merchant, hourly: fixture([]) },
    );
    expect(result.data?.comparison?.baselineWindow).toEqual({
      startLocalDate: '2026-11-22',
      endLocalDateExclusive: '2026-11-24',
    });
  });
  it('calculates growth from a positive baseline', async () => {
    const data = [row('2026-11-29', 8, 100), row('2026-11-30', 8, 150)];
    const result = await getKpis(
      ctx,
      { ...input, startDate: '2026-11-30', hourEndExclusive: 9, compareWith: 'previous_period' },
      { merchant, hourly: fixture(data) },
    );
    expect(result.data?.comparison).toMatchObject({
      absoluteDifference: { paymentValue: 50 },
      growthRate: { paymentValue: 0.5 },
    });
  });
  it('builds Monday based presets', () => {
    const p = getPeriodPresets(ctx.snapshot);
    expect(p.this_week).toMatchObject({
      startLocalDate: '2026-11-30',
      endLocalDateExclusive: '2026-12-01',
    });
    expect(p.last_week).toMatchObject({
      startLocalDate: '2026-11-23',
      endLocalDateExclusive: '2026-11-30',
    });
    expect(p.this_month.startLocalDate).toBe('2026-11-01');
  });
});
