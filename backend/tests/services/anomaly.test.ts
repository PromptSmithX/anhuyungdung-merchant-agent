import { describe, it, expect, vi } from 'vitest';
import { detectAnomaly, type AnomalyInput } from '../../src/services/anomaly-detection';
import { addDays } from '../../src/domain/dates';
import { ctx, merchant, row, fixture } from '../helpers/hourly-fixture';
const input: AnomalyInput = {
  targetDate: '2026-11-30',
  metric: 'payment_value',
  lookbackWeeks: 8,
  hourEndExclusive: 9,
};
const rows = (target: number, constant = false) => [
  row(input.targetDate, 8, target),
  ...Array.from({ length: 8 }, (_, i) =>
    row(addDays(input.targetDate, -7 * (i + 1)), 8, constant ? 100 : 96 + i),
  ),
];
describe('anomalies', () => {
  const run = (data: ReturnType<typeof rows>) =>
    detectAnomaly(ctx, input, { merchant, hourly: fixture(data) });

  it('flags a downward anomaly', async () => {
    expect((await run(rows(10))).data).toMatchObject({ isAnomaly: true, direction: 'down' });
  });
  it('flags an upward anomaly', async () => {
    expect((await run(rows(200))).data).toMatchObject({ isAnomaly: true, direction: 'up' });
  });
  it('does not flag a normal day', async () => {
    expect((await run(rows(100))).data?.isAnomaly).toBe(false);
  });
  it('treats a matching constant baseline as normal', async () => {
    expect((await run(rows(100, true))).data).toMatchObject({ zScore: null, isAnomaly: false });
  });
  it('reports a differing constant baseline as partial', async () => {
    expect(await run(rows(101, true))).toMatchObject({
      status: 'partial',
      errorCode: 'BASELINE_CONSTANT',
    });
  });
  it('requires at least six baseline dates', async () => {
    expect((await run(rows(100).slice(0, 6))).errorCode).toBe('INSUFFICIENT_BASELINE');
  });
  it('requires a fully observed target', async () => {
    expect((await run(rows(100).slice(1))).errorCode).toBe('TARGET_NOT_OBSERVED');
  });
  it('runs anomaly analysis without calling fetch', async () => {
    const fetch = vi.spyOn(globalThis, 'fetch');
    try {
      await run(rows(200));
      expect(fetch).not.toHaveBeenCalled();
    } finally {
      fetch.mockRestore();
    }
  });

  it('applies the partial-day cutoff to target and baseline', async () => {
    const data = [
      row(input.targetDate, 8, 10),
      row(input.targetDate, 9, 20),
      row(input.targetDate, 10, 1),
    ];
    for (let k = 1; k <= 8; k++) {
      const date = addDays(input.targetDate, -7 * k);
      data.push(row(date, 8, 5), row(date, 9, 15), row(date, 10, 100000));
    }
    const result = await detectAnomaly(
      ctx,
      { ...input, hourEndExclusive: 10 },
      { merchant: { ...merchant, closingHour: 11 }, hourly: fixture(data) },
    );
    expect(result.data).toMatchObject({ observed: 30, baselineMedian: 20 });
  });
  it('uses baseline dates exactly seven days apart', async () => {
    const result = await detectAnomaly(ctx, input, { merchant, hourly: fixture(rows(100)) });
    expect(result.data?.baselineDates.map((d) => d.date)).toEqual(
      Array.from({ length: 8 }, (_, i) => addDays(input.targetDate, -7 * (i + 1))),
    );
  });
  it('excludes the target date from the baseline', async () => {
    const result = await run(rows(100));
    expect(result.data?.baselineDates.map((date) => date.date)).not.toContain(input.targetDate);
  });
  it('excludes incomplete baseline dates while retaining enough observations', async () => {
    const data = rows(100).filter((r) => r.localDate !== addDays(input.targetDate, -7));
    const result = await detectAnomaly(ctx, input, { merchant, hourly: fixture(data) });
    expect(result.status).toBe('success');
    expect(result.data?.excludedDates).toEqual([
      { date: addDays(input.targetDate, -7), reason: expect.any(String) },
    ]);
    expect(result.data?.baselineDates).toHaveLength(7);
  });
  it('excludes hours moving against the total and computes contribution shares', async () => {
    const data = [
      row(input.targetDate, 8, 130),
      row(input.targetDate, 9, 110),
      row(input.targetDate, 10, 90),
    ];
    for (let k = 1; k <= 8; k++) {
      const date = addDays(input.targetDate, -7 * k);
      data.push(row(date, 8, 100), row(date, 9, 100), row(date, 10, 100));
    }
    const result = await detectAnomaly(
      ctx,
      { ...input, hourEndExclusive: 11 },
      { merchant: { ...merchant, closingHour: 11 }, hourly: fixture(data) },
    );
    expect(
      result.data?.contributingHours.map(({ hour, shareOfTotalDifference }) => ({
        hour,
        shareOfTotalDifference,
      })),
    ).toEqual([
      { hour: 8, shareOfTotalDifference: 1 },
      { hour: 9, shareOfTotalDifference: 1 / 3 },
    ]);
  });
  it('rejects lookbacks outside the allowed range', async () => {
    for (const lookbackWeeks of [3, 13]) {
      const result = await detectAnomaly(
        ctx,
        { ...input, lookbackWeeks },
        { merchant, hourly: fixture(rows(100)) },
      );
      expect(result.errorCode).toBe('INVALID_INPUT');
    }
  });
  it('defaults a null lookback to eight weeks', async () => {
    const result = await detectAnomaly(
      ctx,
      { ...input, lookbackWeeks: null },
      { merchant, hourly: fixture(rows(100)) },
    );
    expect(result.data?.baselineDates).toHaveLength(8);
  });
});
