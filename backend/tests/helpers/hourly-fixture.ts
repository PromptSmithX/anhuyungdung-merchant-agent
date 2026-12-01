import type { HourlyRepo, HourlyRow, MerchantProfile } from '../../src/domain/ports';
import type { RequestContext } from '../../src/domain/context';
export const merchant: MerchantProfile = {
  merchantId: 'm',
  displayName: 'Test',
  category: 'test',
  timezone: 'Asia/Ho_Chi_Minh',
  openingHour: 8,
  closingHour: 10,
  businessContext: {},
};
export const ctx: RequestContext = {
  merchantId: 'm',
  sessionId: 's',
  requestId: 'r',
  snapshot: {
    version: 'v',
    timezone: merchant.timezone,
    startLocalDate: '2026-06-01',
    endLocalDateExclusive: '2026-12-01',
    referenceLocalDate: '2026-11-30',
    dataAsOf: '2026-11-30T17:00:00Z',
  },
};
export const row = (
  localDate: string,
  localHour: number,
  paymentValue: number,
  transactionCount = 1,
): HourlyRow => ({
  localDate,
  localHour,
  paymentValue,
  transactionCount,
  identifiedCount: 0,
  identifiedPaymentValue: 0,
});
export const fixture = (rows: HourlyRow[]): HourlyRepo => ({
  async getHourly(q) {
    return rows.filter(
      (r) =>
        r.localDate >= q.startLocalDate &&
        r.localDate < q.endLocalDateExclusive &&
        r.localHour >= (q.hourStart ?? 0) &&
        r.localHour < (q.hourEndExclusive ?? 24),
    );
  },
});
