import type { RequestContext } from '../../src/domain/context';
import type {
  CustomerStatsRow,
  CustomerStatsRepo,
  HourlyRepo,
  MerchantProfile,
} from '../../src/domain/ports';

export const ctx: RequestContext = {
  merchantId: 'm',
  sessionId: 's',
  requestId: 'r',
  snapshot: {
    version: 'snap-2026-11-30-v1',
    timezone: 'Asia/Ho_Chi_Minh',
    startLocalDate: '2026-06-04',
    endLocalDateExclusive: '2026-12-01',
    referenceLocalDate: '2026-11-30',
    dataAsOf: '2026-11-30T17:00:00Z',
  },
};
export const merchant: MerchantProfile = {
  merchantId: 'm',
  displayName: 'M',
  category: 'x',
  timezone: 'Asia/Ho_Chi_Minh',
  openingHour: 6,
  closingHour: 21,
  businessContext: {},
};
export function customer(overrides: Partial<CustomerStatsRow> = {}): CustomerStatsRow {
  return {
    customerId: 'c',
    displayAlias: 'Kh?ch',
    firstPaymentAt: '2026-06-04T00:00:00Z',
    lastPaymentAt: '2026-11-20T00:00:00Z',
    paymentDays: 3,
    transactionCount: 4,
    totalValue: 400,
    medianIntervalDays: 4,
    intervalSampleCount: 2,
    ...overrides,
  };
}
export function customerRepo(rows: CustomerStatsRow[]): CustomerStatsRepo {
  return { getCustomerStats: async () => rows };
}
export function coverageHourlyRepo(identified: number, total: number): HourlyRepo {
  return {
    getHourly: async () => [
      {
        localDate: '2026-11-20',
        localHour: 8,
        paymentValue: 0,
        transactionCount: total,
        identifiedCount: identified,
        identifiedPaymentValue: 0,
      },
    ],
  };
}
