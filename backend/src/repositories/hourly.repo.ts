import type { HourlyRepo, HourlyRow } from '../domain/ports';
export function createD1HourlyRepo(db: D1Database): HourlyRepo {
  return {
    async getHourly(q) {
      const result = await db
        .prepare(
          `SELECT local_date, local_hour, payment_value, transaction_count,
                  identified_count, identified_payment_value
           FROM agg_payment_hourly
           WHERE merchant_id = ? AND artifact_version = ?
             AND local_date >= ? AND local_date < ?
             AND local_hour >= ? AND local_hour < ?
           ORDER BY local_date, local_hour`,
        )
        .bind(
          q.merchantId,
          q.artifactVersion,
          q.startLocalDate,
          q.endLocalDateExclusive,
          q.hourStart ?? 0,
          q.hourEndExclusive ?? 24,
        )
        .all<{
          local_date: string;
          local_hour: number;
          payment_value: number;
          transaction_count: number;
          identified_count: number;
          identified_payment_value: number;
        }>();
      return result.results.map((r): HourlyRow => ({
        localDate: r.local_date,
        localHour: r.local_hour,
        paymentValue: r.payment_value,
        transactionCount: r.transaction_count,
        identifiedCount: r.identified_count,
        identifiedPaymentValue: r.identified_payment_value,
      }));
    },
  };
}
