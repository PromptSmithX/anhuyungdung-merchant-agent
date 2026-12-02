import { describe, expect, it } from 'vitest';
import {
  buildGoldenHour,
  buildHourSlots,
  buildMonthBuckets,
  buildRecentDays,
  buildWeekBuckets,
  formatWeekAxisLabel,
  formatWeekRangeLabel,
  selectGoldenHour,
} from '../../src/api/dashboard-v2';
import { handleLedger, handleLedgerInsight, handleOverview, type DashboardDeps } from '../../src/api/dashboard';
import { LedgerInsightResponseSchema, LedgerResponseSchema, OverviewResponseSchema } from '../../src/api/dto';
import type { RequestContext, SnapshotInfo } from '../../src/domain/context';
import type { CustomerStatsRow, HourlyRow, MerchantProfile } from '../../src/domain/ports';

const merchant: MerchantProfile = {
  merchantId: 'm_test',
  displayName: 'Test Shop',
  category: 'F&B',
  timezone: 'Asia/Ho_Chi_Minh',
  openingHour: 6,
  closingHour: 21,
  businessContext: {},
};

function makeCtx(overrides: Partial<SnapshotInfo> = {}): RequestContext {
  return {
    merchantId: 'm_test',
    sessionId: 's_test',
    requestId: 'req-1',
    snapshot: {
      version: 'snap-2026-11-30-v1',
      timezone: 'Asia/Ho_Chi_Minh',
      startLocalDate: '2026-06-04',
      endLocalDateExclusive: '2026-12-01',
      referenceLocalDate: '2026-11-30',
      dataAsOf: '2026-11-30T17:00:00Z',
      ...overrides,
    },
  };
}

function makeHourlyRepo(rows: HourlyRow[]) {
  return {
    async getHourly(q: {
      startLocalDate: string;
      endLocalDateExclusive: string;
      hourStart: number | null;
      hourEndExclusive: number | null;
    }) {
      const hStart = q.hourStart ?? 0;
      const hEnd = q.hourEndExclusive ?? 24;
      return rows.filter(
        (r) =>
          r.localDate >= q.startLocalDate &&
          r.localDate < q.endLocalDateExclusive &&
          r.localHour >= hStart &&
          r.localHour < hEnd,
      );
    },
  };
}

function makeDeps(
  hourlyRows: HourlyRow[],
  customerRows: CustomerStatsRow[] = [],
  recentPayments: Array<{
    transactionAt: string;
    localDate: string;
    localTime: string;
    amount: number;
    channelLabel: string;
  }> = [],
): DashboardDeps {
  return {
    hourly: makeHourlyRepo(hourlyRows),
    customers: {
      async getCustomerStats() {
        return customerRows;
      },
    },
    merchant: {
      async getMerchant() {
        return merchant;
      },
    },
    payments: {
      async getRecentPayments(q) {
        return recentPayments.slice(0, q.limit);
      },
    },
  };
}

describe('dashboard v2 helpers', () => {
  it('selects golden hour by highest growthRate, ignores zero baselines, breaks ties by absolute increase', () => {
    const slots = buildHourSlots(6, 21);

    // Slot 0 (6-9): 100 -> 300 (yesterday 0? wait: 0 -> 1000 ignored; let's make 6-9: 0 -> 500 ignored!)
    // Slot 1 (9-12): 1000 -> 1500 (+50%, +500)
    // Slot 2 (12-15): 2000 -> 3000 (+50%, +1000) -> wins tie-break!
    // Slot 3 (15-18): 1000 -> 1200 (+20%, +200)
    // Slot 4 (18-21): 500 -> 400 (-20%)
    const gh = selectGoldenHour({
      date: '2026-11-30',
      comparisonDate: '2026-11-29',
      slots,
      yesterdayValues: [0, 1000, 2000, 1000, 500],
      todayValues: [500, 1500, 3000, 1200, 400],
    });

    expect(gh).not.toBeNull();
    expect(gh!.hourStart).toBe(12);
    expect(gh!.hourEndExclusive).toBe(15);
    expect(gh!.label).toBe('12h–15h');
    expect(gh!.comparisonLabel).toBe('so với hôm qua');
    expect(gh!.growthRate).toBeCloseTo(0.5, 10);
    expect(gh!.buckets).toHaveLength(5);
    expect(gh!.buckets.map((b) => b.label)).toEqual(['6–9h', '9–12h', '12–15h', '15–18h', '18–21h']);
    expect(gh!.buckets.map((b) => b.highlight)).toEqual([false, false, true, false, false]);
  });

  it('returns null goldenHour when no slot has positive growth with both values > 0', () => {
    const slots = buildHourSlots(6, 21);
    const noneUp = selectGoldenHour({
      date: '2026-11-30',
      comparisonDate: '2026-11-29',
      slots,
      yesterdayValues: [0, 1000, 2000, 1500, 800],
      todayValues: [9000, 1000, 1800, 0, 700],
    });
    expect(noneUp).toBeNull();
  });

  it('falls back to same-weekday insight on overview when goldenHour is null', async () => {
    const rows: HourlyRow[] = [];
    for (let h = 6; h < 21; h++) {
      rows.push({
        localDate: '2026-11-29',
        localHour: h,
        paymentValue: 100_000,
        transactionCount: 1,
        identifiedCount: 1,
        identifiedPaymentValue: 100_000,
      });
      rows.push({
        localDate: '2026-11-30',
        localHour: h,
        paymentValue: 80_000,
        transactionCount: 1,
        identifiedCount: 1,
        identifiedPaymentValue: 80_000,
      });
    }

    const res = await handleOverview(makeCtx(), makeDeps(rows));
    expect(res.status).toBe(200);
    const body = OverviewResponseSchema.parse(await res.json());
    expect(body.data!.goldenHour).toBeNull();
    expect(body.data!.insight?.insightKey).toBe('same_weekday:overview:2026-11-30:snap-2026-11-30-v1');
  });

  it('never selects a slot with a missing hour yesterday even when its growth is largest, keeping its bucket entry', async () => {
    const rows: HourlyRow[] = [];
    const pushRow = (localDate: string, localHour: number, paymentValue: number) => {
      rows.push({
        localDate,
        localHour,
        paymentValue,
        transactionCount: paymentValue > 0 ? 1 : 0,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      });
    };

    // Today (2026-11-30): all hours 6..20 observed with transactionCount > 0.
    // Yesterday (2026-11-29): slot 15-18 is missing hour 15 (only 16 & 17 -> 6,000 vs today 5,430,000 = +90,400%).
    // Slot 9-12 has full trading coverage both days (today 1,500,000 vs yesterday 1,000,000 = +50%).
    for (let h = 6; h < 21; h++) {
      if (h === 15) {
        pushRow('2026-11-30', h, 769_000);
      } else if (h === 16) {
        pushRow('2026-11-29', h, 2_000);
        pushRow('2026-11-30', h, 2_725_000);
      } else if (h === 17) {
        pushRow('2026-11-29', h, 4_000);
        pushRow('2026-11-30', h, 1_936_000);
      } else if (h === 9) {
        pushRow('2026-11-29', h, 200_000);
        pushRow('2026-11-30', h, 500_000);
      } else if (h === 10) {
        pushRow('2026-11-29', h, 300_000);
        pushRow('2026-11-30', h, 500_000);
      } else if (h === 11) {
        pushRow('2026-11-29', h, 500_000);
        pushRow('2026-11-30', h, 500_000);
      } else {
        pushRow('2026-11-29', h, 200_000);
        pushRow('2026-11-30', h, 100_000);
      }
    }

    const gh = await buildGoldenHour(makeCtx(), merchant, makeHourlyRepo(rows));
    expect(gh).not.toBeNull();
    expect(gh!.hourStart).toBe(9);
    expect(gh!.hourEndExclusive).toBe(12);
    expect(gh!.growthRate).toBeCloseTo(0.5, 10);
    expect(gh!.buckets).toHaveLength(5);
    expect(gh!.buckets[1]!.highlight).toBe(true);
    expect(gh!.buckets[3]).toEqual({
      hourStart: 15,
      hourEndExclusive: 18,
      label: '15–18h',
      paymentValue: 5_430_000,
      highlight: false,
    });

    // Also verify a missing hour today disqualifies a slot in selectGoldenHour.
    const slots = buildHourSlots(6, 21);
    const todayGap = selectGoldenHour({
      date: '2026-11-30',
      comparisonDate: '2026-11-29',
      slots,
      todayValues: [100, 1500, 5000, 100, 100],
      yesterdayValues: [100, 1000, 500, 100, 100],
      todayObservedHours: [3, 3, 2, 3, 3],
      yesterdayObservedHours: [3, 3, 3, 3, 3],
    });
    expect(todayGap).not.toBeNull();
    expect(todayGap!.hourStart).toBe(9);
    expect(todayGap!.buckets[2]).toEqual({
      hourStart: 12,
      hourEndExclusive: 15,
      label: '12–15h',
      paymentValue: 5000,
      highlight: false,
    });
  });

  it('returns null goldenHour and falls back to same-weekday insight when every slot has a coverage gap', async () => {
    const rows: HourlyRow[] = [];
    // Omit the first hour of every 3-hour slot yesterday (hours 6, 9, 12, 15, 18),
    // even though every slot shows positive growth from its observed hours.
    for (let h = 6; h < 21; h++) {
      rows.push({
        localDate: '2026-11-30',
        localHour: h,
        paymentValue: 500_000,
        transactionCount: 5,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      });
      if ((h - 6) % 3 !== 0) {
        rows.push({
          localDate: '2026-11-29',
          localHour: h,
          paymentValue: 100_000,
          transactionCount: 1,
          identifiedCount: 0,
          identifiedPaymentValue: 0,
        });
      }
    }

    const res = await handleOverview(makeCtx(), makeDeps(rows));
    expect(res.status).toBe(200);
    const body = OverviewResponseSchema.parse(await res.json());
    expect(body.data!.goldenHour).toBeNull();
    expect(body.data!.insight?.insightKey).toBe('same_weekday:overview:2026-11-30:snap-2026-11-30-v1');
  });

  it('excludes any slot where yesterday or today has an hour with 0 transactions, keeping its bucket entry', async () => {
    const rows: HourlyRow[] = [];
    const pushRow = (
      localDate: string,
      localHour: number,
      paymentValue: number,
      transactionCount = paymentValue > 0 ? 1 : 0,
    ) => {
      rows.push({
        localDate,
        localHour,
        paymentValue,
        transactionCount,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      });
    };

    // Every hour 6..20 has a row on both days, mirroring the seeded 29/11 abnormal pattern:
    // - Slot 15-18 yesterday has explicit 0-transaction row at hour 15 (+90,400% if not excluded).
    // - Slot 18-21 today has explicit 0-transaction row at hour 20 (+1,360% if not excluded).
    // - Slot 9-12 has transactionCount > 0 in all 3 hours both days (+50% growth) -> selected.
    for (let h = 6; h < 21; h++) {
      if (h === 15) {
        pushRow('2026-11-29', h, 0, 0);
        pushRow('2026-11-30', h, 769_000, 7);
      } else if (h === 16) {
        pushRow('2026-11-29', h, 2_000, 2);
        pushRow('2026-11-30', h, 2_725_000, 14);
      } else if (h === 17) {
        pushRow('2026-11-29', h, 4_000, 4);
        pushRow('2026-11-30', h, 1_936_000, 17);
      } else if (h === 18) {
        pushRow('2026-11-29', h, 7_000, 4);
        pushRow('2026-11-30', h, 1_049_000, 10);
      } else if (h === 19) {
        pushRow('2026-11-29', h, 3_000, 3);
        pushRow('2026-11-30', h, 660_000, 5);
      } else if (h === 20) {
        pushRow('2026-11-29', h, 107_000, 1);
        pushRow('2026-11-30', h, 0, 0);
      } else if (h >= 9 && h < 12) {
        pushRow('2026-11-29', h, 200_000, 2);
        pushRow('2026-11-30', h, 300_000, 3);
      } else {
        pushRow('2026-11-29', h, 200_000, 2);
        pushRow('2026-11-30', h, 100_000, 1);
      }
    }

    const gh = await buildGoldenHour(makeCtx(), merchant, makeHourlyRepo(rows));
    expect(gh).not.toBeNull();
    expect(gh!.hourStart).toBe(9);
    expect(gh!.hourEndExclusive).toBe(12);
    expect(gh!.growthRate).toBeCloseTo(0.5, 10);
    expect(gh!.buckets[3]).toEqual({
      hourStart: 15,
      hourEndExclusive: 18,
      label: '15–18h',
      paymentValue: 5_430_000,
      highlight: false,
    });
    expect(gh!.buckets[4]).toEqual({
      hourStart: 18,
      hourEndExclusive: 21,
      label: '18–21h',
      paymentValue: 1_709_000,
      highlight: false,
    });

    // When all positive-growth slots have an hour with 0 transactions (leaving only negative-growth
    // slot 6-9 comparable), goldenHour is null and overview falls back to same-weekday insight.
    const noPositiveComparableRows = rows.map((r) =>
      r.localDate === '2026-11-29' && r.localHour === 9
        ? { ...r, paymentValue: 0, transactionCount: 0 }
        : r,
    );
    const overviewRes = await handleOverview(makeCtx(), makeDeps(noPositiveComparableRows));
    expect(overviewRes.status).toBe(200);
    const overviewBody = OverviewResponseSchema.parse(await overviewRes.json());
    expect(overviewBody.data!.goldenHour).toBeNull();
    expect(overviewBody.data!.insight?.insightKey).toBe(
      'same_weekday:overview:2026-11-30:snap-2026-11-30-v1',
    );
  });

  it('formats week labels (same-month vs cross-month), clips at snapshot start, and picks selectedBucketKey', async () => {
    expect(formatWeekAxisLabel('2026-11-23', '2026-11-30')).toBe('23–29/11');
    expect(formatWeekAxisLabel('2026-10-26', '2026-11-02')).toBe('26/10–01/11');
    expect(formatWeekRangeLabel('2026-10-26', '2026-11-02')).toBe('26/10 – 01/11');

    // Snapshot starts mid-week on 2026-06-04 (Thu) and ends on referenceLocalDate 2026-06-15 (Mon).
    // Candidate 7 weeks end at 2026-06-15..2026-06-22, so:
    // - weeks before 2026-06-01 are dropped
    // - 2026-06-01..2026-06-08 is clipped at start => partial: true
    // - 2026-06-08..2026-06-15 is full => partial: false (selectedBucketKey!)
    // - 2026-06-15..2026-06-22 is clipped at end => partial: true
    const ctx = makeCtx({
      startLocalDate: '2026-06-04',
      endLocalDateExclusive: '2026-06-16',
      referenceLocalDate: '2026-06-15',
    });
    const rows: HourlyRow[] = [
      {
        localDate: '2026-06-05',
        localHour: 9,
        paymentValue: 500_000,
        transactionCount: 5,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      },
      {
        localDate: '2026-06-10',
        localHour: 9,
        paymentValue: 900_000,
        transactionCount: 9,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      },
      {
        localDate: '2026-06-15',
        localHour: 9,
        paymentValue: 300_000,
        transactionCount: 3,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      },
    ];

    const { weeks, selectedBucketKey } = await buildWeekBuckets(
      ctx,
      merchant,
      makeHourlyRepo(rows),
    );
    expect(weeks.map((w) => w.key)).toEqual(['2026-06-01', '2026-06-08', '2026-06-15']);
    expect(weeks.map((w) => w.partial)).toEqual([true, false, true]);
    expect(weeks.map((w) => w.paymentValue)).toEqual([500_000, 900_000, 300_000]);
    expect(selectedBucketKey).toBe('2026-06-08');
  });

  it('marks reference month partial unless referenceLocalDate is the last day of that month', async () => {
    const midMonthCtx = makeCtx({
      startLocalDate: '2026-09-10',
      endLocalDateExclusive: '2026-11-16',
      referenceLocalDate: '2026-11-15',
    });
    const midRes = await buildMonthBuckets(midMonthCtx, merchant, makeHourlyRepo([]));
    expect(midRes.months.map((m) => m.key)).toEqual(['2026-09', '2026-10', '2026-11']);
    expect(midRes.months.map((m) => m.label)).toEqual(['T9', 'T10', 'T11']);
    expect(midRes.months.map((m) => m.monthLabel)).toEqual(['tháng 9', 'tháng 10', 'tháng 11']);
    expect(midRes.months.map((m) => m.partial)).toEqual([true, false, true]);
    expect(midRes.selectedBucketKey).toBe('2026-10');

    const endMonthCtx = makeCtx({
      startLocalDate: '2026-09-10',
      endLocalDateExclusive: '2026-12-01',
      referenceLocalDate: '2026-11-30',
    });
    const endRes = await buildMonthBuckets(endMonthCtx, merchant, makeHourlyRepo([]));
    expect(endRes.months.map((m) => m.partial)).toEqual([true, false, false]);
    expect(endRes.selectedBucketKey).toBe('2026-11');
  });

  it.each([
    { period: 'week', key: '2026-11-02', start: '2026-11-02', end: '2026-11-09', kpiStart: '2026-11-09' },
    { period: 'month', key: '2026-10', start: '2026-10-01', end: '2026-11-01', kpiStart: '2026-11-01' },
  ])('uses the selected complete $period for heatmaps during a partial period', async ({ period, key, start, end, kpiStart }) => {
    const ctx = makeCtx({
      startLocalDate: '2026-09-10',
      endLocalDateExclusive: '2026-11-12',
      referenceLocalDate: '2026-11-11',
    });
    const response = await handleLedger(
      ctx,
      new URL(`http://localhost/api/merchant/ledger?period=${period}`),
      makeDeps([]),
    );
    const { data } = LedgerResponseSchema.parse(await response.json());
    expect(data?.selectedBucketKey).toBe(key);
    expect(data?.heatmap?.window).toEqual({ startLocalDate: start, endLocalDateExclusive: end });
    expect(data?.window).toEqual({ startLocalDate: kpiStart, endLocalDateExclusive: '2026-11-12' });
  });

  it('clips 14-day recentDays window at snapshot start and marks observed from hour coverage', async () => {
    const ctx = makeCtx({
      startLocalDate: '2026-06-04',
      endLocalDateExclusive: '2026-06-11',
      referenceLocalDate: '2026-06-10',
    });
    const rows: HourlyRow[] = [
      {
        localDate: '2026-06-05',
        localHour: 10,
        paymentValue: 200_000,
        transactionCount: 2,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      },
    ];
    const days = await buildRecentDays(ctx, '2026-06-10', merchant, makeHourlyRepo(rows));
    expect(days).toHaveLength(7);
    expect(days[0]).toEqual({
      date: '2026-06-04',
      isoWeekday: 4,
      label: '04/06',
      paymentValue: 0,
      transactionCount: 0,
      observed: false,
    });
    expect(days[1]!.observed).toBe(true);
    expect(days[6]!.date).toBe('2026-06-10');
  });

  it('returns insufficient_data with null data and Vietnamese limitation when insight target has no data', async () => {
    const ctx = makeCtx();
    const deps = makeDeps([]);
    for (const qs of [
      'kind=recent_day&targetDate=2026-11-30',
      'kind=same_weekday&targetDate=2026-11-30',
      'kind=week&startDate=2026-11-23',
      'kind=month&month=2026-11',
    ]) {
      const res = await handleLedgerInsight(
        ctx,
        new URL(`http://localhost/api/merchant/ledger/insight?${qs}`),
        deps,
      );
      expect(res.status).toBe(200);
      const body = LedgerInsightResponseSchema.parse(await res.json());
      expect(body.status).toBe('insufficient_data');
      expect(body.data).toBeNull();
      expect(body.limitations.length).toBeGreaterThan(0);
    }
  });
});
