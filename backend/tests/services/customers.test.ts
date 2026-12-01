import { describe, expect, it } from 'vitest';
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
});
