import { describe, expect, it, vi } from 'vitest';
import { CustomerProfileSchema } from '../../src/api/dto';
import { getCustomersAtRisk } from '../../src/services/customer-analytics';
import {
  ctx,
  merchant,
  customer,
  customerRepo,
  coverageHourlyRepo,
} from '../helpers/customer-fixture';

const input = { limit: null, sortBy: null } as const;
const run = (rows = [customer()], identified = 10, total = 10, options = input) =>
  getCustomersAtRisk(ctx, options, {
    merchant,
    customers: customerRepo(rows),
    hourly: coverageHourlyRepo(identified, total),
  });

describe('customer risk', () => {
  it('requires a risk ratio strictly greater than two', async () => {
    const result = await run([
      customer({ customerId: 'boundary', medianIntervalDays: 5 }),
      customer({ customerId: 'risk', medianIntervalDays: 10 / 2.01 }),
    ]);
    expect(result.data!.items.map((x) => x.customerId)).toEqual(['risk']);
    expect(result.data!.items[0]!.riskRatio).toBeCloseTo(2.01);
  });
  it('excludes rows with inadequate payment days or interval samples', async () => {
    const result = await run([
      customer({ paymentDays: 2 }),
      customer({ intervalSampleCount: 1 }),
      customer({ medianIntervalDays: null }),
      customer({ medianIntervalDays: 0 }),
    ]);
    expect(result.data!.eligibleCount).toBe(0);
  });
  it('uses the local date of the last payment', async () => {
    const result = await run([customer({ lastPaymentAt: '2026-11-20T18:30:00Z' })]);
    expect(result.data!.items[0]!.lastPaymentLocalDate).toBe('2026-11-21');
    expect(result.data!.items[0]!.recencyDays).toBe(9);
  });
  it('does not substitute transaction count for distinct payment days', async () => {
    const result = await run([customer({ paymentDays: 2, transactionCount: 1000 })]);
    expect(result.data!.eligibleCount).toBe(0);
  });
  it('computes cohort totals before applying the display limit', async () => {
    const rows = Array.from({ length: 12 }, (_, i) =>
      customer({ customerId: String(i).padStart(2, '0') }),
    );
    const a = await getCustomersAtRisk(
      ctx,
      { limit: 2, sortBy: null },
      { merchant, customers: customerRepo(rows), hourly: coverageHourlyRepo(10, 10) },
    );
    const b = await getCustomersAtRisk(
      ctx,
      { limit: 20, sortBy: null },
      { merchant, customers: customerRepo(rows), hourly: coverageHourlyRepo(10, 10) },
    );
    for (const result of [a, b])
      expect(result.data).toMatchObject({
        atRiskCount: 12,
        cohortPaymentTotal: 4800,
        cohortTransactionCount: 48,
        referencePaymentValue: 100,
        eligibleCount: 12,
      });
    expect(a.data!.items).toHaveLength(2);
    expect(b.data!.items).toHaveLength(12);
  });
  it('sorts historical value descending and breaks ties by customer ID', async () => {
    const rows = [
      customer({ customerId: 'b', totalValue: 500 }),
      customer({ customerId: 'a', totalValue: 500 }),
      customer({ customerId: 'c', totalValue: 100 }),
    ];
    const result = await getCustomersAtRisk(
      ctx,
      { limit: 20, sortBy: 'historical_payment_value' },
      { merchant, customers: customerRepo(rows), hourly: coverageHourlyRepo(10, 10) },
    );
    expect(result.data!.items.map((x) => x.customerId)).toEqual(['a', 'b', 'c']);
  });
  it('defaults to ten displayed customers', async () => {
    const rows = Array.from({ length: 12 }, (_, i) => customer({ customerId: String(i) }));
    expect((await run(rows)).data!.items).toHaveLength(10);
  });
  it('rejects limits outside one through twenty', async () => {
    for (const limit of [0, 21])
      expect(
        (
          await getCustomersAtRisk(
            ctx,
            { limit, sortBy: null },
            { merchant, customers: customerRepo([]), hourly: coverageHourlyRepo(0, 0) },
          )
        ).errorCode,
      ).toBe('INVALID_INPUT');
  });
  it('reports no customer identity when identified payments are zero', async () => {
    expect(await run([customer()], 0, 10)).toMatchObject({
      status: 'insufficient_data',
      errorCode: 'NO_CUSTOMER_IDENTITY',
    });
  });
  it('reports partial coverage at twenty percent', async () => {
    expect(await run([customer()], 2, 10)).toMatchObject({
      status: 'partial',
      coverage: { identificationCoverage: 0.2 },
    });
  });
  it('returns a successful empty cohort with an alternative', async () => {
    const result = await run([customer({ medianIntervalDays: 5 })]);
    expect(result.status).toBe('success');
    expect(result.data!.atRiskCount).toBe(0);
    expect(result.limitations.some((x) => x.includes('khung giờ'))).toBe(true);
  });
  it('returns a safe data access error when a repository throws', async () => {
    const result = await getCustomersAtRisk(ctx, input, {
      merchant,
      customers: {
        getCustomerStats: async () => {
          throw new Error('secret stack');
        },
      },
      hourly: coverageHourlyRepo(10, 10),
    });
    expect(result).toMatchObject({ status: 'error', errorCode: 'DATA_ACCESS_ERROR' });
    expect(JSON.stringify(result)).not.toContain('secret stack');
  });

  it('computes empty-cohort profile nulls and skips the transaction query', async () => {
    const getCustomerTransactions = vi.fn(async () => []);
    const result = await getCustomersAtRisk(ctx, input, {
      merchant,
      customers: {
        getCustomerStats: async () => [customer({ medianIntervalDays: 5 })],
        getCustomerTransactions,
      },
      hourly: coverageHourlyRepo(10, 10),
    });
    expect(getCustomerTransactions).not.toHaveBeenCalled();
    expect(result.data!.profile).toEqual({
      averagePaymentValue: null,
      typicalCycleDays: null,
      hourShare: [],
      valueBands: [],
      recencyBands: [],
    });
    expect(() => CustomerProfileSchema.parse(result.data!.profile)).not.toThrow();
  });

  it('computes profile medians, recency band edges (30, 60), hourShare and value band edges (50k, 150k)', async () => {
    // Reference local date is 2026-11-30 (Asia/Ho_Chi_Minh).
    // Build 4 at-risk customers:
    // - c1: last=2026-11-01 -> recency=29 (<30), median=2 (riskRatio=14.5)
    // - c2: last=2026-10-31 -> recency=30 (30..60), median=3 (riskRatio=10)
    // - c3: last=2026-10-01 -> recency=60 (30..60), median=4 (riskRatio=15)
    // - c4: last=2026-09-30 -> recency=61 (>60), median=5 (riskRatio=12.2)
    // Sorted medians: [2, 3, 4, 5] -> median = 3.5 -> rounded = 4
    const rows = [
      customer({
        customerId: 'c1',
        displayAlias: 'Khách #1',
        lastPaymentAt: '2026-11-01T01:00:00Z',
        medianIntervalDays: 2,
        transactionCount: 2,
        totalValue: 100_000,
      }),
      customer({
        customerId: 'c2',
        displayAlias: 'Khách #2',
        lastPaymentAt: '2026-10-31T01:00:00Z',
        medianIntervalDays: 3,
        transactionCount: 2,
        totalValue: 200_000,
      }),
      customer({
        customerId: 'c3',
        displayAlias: 'Khách #3',
        lastPaymentAt: '2026-10-01T01:00:00Z',
        medianIntervalDays: 4,
        transactionCount: 1,
        totalValue: 150_000,
      }),
      customer({
        customerId: 'c4',
        displayAlias: 'Khách #4',
        lastPaymentAt: '2026-09-30T01:00:00Z',
        medianIntervalDays: 5,
        transactionCount: 1,
        totalValue: 50_000,
      }),
    ];
    // Opening hours: 08..20 -> slots 08-11, 11-14, 14-17, 17-20
    const customMerchant = { ...merchant, openingHour: 8, closingHour: 20 };
    const getCustomerTransactions = vi.fn(async () => [
      // 2026-06-03T23:30:00Z = 2026-06-04 06:30 +07:00 (inside window, before 08h) -> lt_50k (49_999)
      // Wait: use 08:30 local = 01:30Z so it lands in 08-11 slot:
      { transactionAt: '2026-06-04T01:30:00Z', amountVnd: 49_999 }, // 08:30 -> 08-11, lt_50k
      { transactionAt: '2026-06-04T04:00:00Z', amountVnd: 50_000 }, // 11:00 -> 11-14, 50k_150k
      { transactionAt: '2026-06-04T07:00:00Z', amountVnd: 149_999 }, // 14:00 -> 14-17, 50k_150k
      { transactionAt: '2026-06-04T10:30:00Z', amountVnd: 150_000 }, // 17:30 -> 17-20, gte_150k
      { transactionAt: '2026-11-30T11:30:00Z', amountVnd: 200_000 }, // 18:30 -> 17-20, gte_150k
      // Out-of-window transactions should be excluded after TZ conversion:
      { transactionAt: '2026-06-03T16:30:00Z', amountVnd: 999_999 }, // 2026-06-03 23:30 +07:00 (before startLocalDate)
      { transactionAt: '2026-11-30T17:00:00Z', amountVnd: 999_999 }, // 2026-12-01 00:00 +07:00 (at endLocalDateExclusive)
    ]);

    const result = await getCustomersAtRisk(ctx, input, {
      merchant: customMerchant,
      customers: {
        getCustomerStats: async () => rows,
        getCustomerTransactions,
      },
      hourly: coverageHourlyRepo(10, 10),
    });

    expect(getCustomerTransactions).toHaveBeenCalledTimes(1);
    const profile = result.data!.profile;
    expect(() => CustomerProfileSchema.parse(profile)).not.toThrow();
    expect(profile.averagePaymentValue).toBeCloseTo(500_000 / 6);
    expect(profile.typicalCycleDays).toBe(4);
    expect(profile.recencyBands).toEqual([
      { key: 'lt_30d', label: 'Dưới 30 ngày', count: 1, share: 0.25 },
      { key: '30_60d', label: 'Từ 30–60 ngày', count: 2, share: 0.5 },
      { key: 'gt_60d', label: 'Trên 60 ngày', count: 1, share: 0.25 },
    ]);
    expect(profile.hourShare).toEqual([
      { key: '08-11', label: '08h–11h', count: 1, share: 0.2 },
      { key: '11-14', label: '11h–14h', count: 1, share: 0.2 },
      { key: '14-17', label: '14h–17h', count: 1, share: 0.2 },
      { key: '17-20', label: '17h–20h', count: 2, share: 0.4 },
    ]);
    expect(profile.valueBands).toEqual([
      { key: 'lt_50k', label: 'Dưới 50.000đ', count: 1, share: 0.2 },
      { key: '50k_150k', label: 'Từ 50.000đ đến dưới 150.000đ', count: 2, share: 0.4 },
      { key: 'gte_150k', label: 'Từ 150.000đ trở lên', count: 2, share: 0.4 },
    ]);
  });
});
