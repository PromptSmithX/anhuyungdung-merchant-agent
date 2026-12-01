import type { CustomerStatsRepo, CustomerStatsRow } from '../domain/ports';
export function createD1CustomerStatsRepo(db: D1Database): CustomerStatsRepo {
  return {
    async getCustomerStats(q) {
      const result = await db
        .prepare(
          `SELECT s.customer_id AS customerId, c.display_alias AS displayAlias,
      s.first_payment_at AS firstPaymentAt, s.last_payment_at AS lastPaymentAt, s.payment_days AS paymentDays,
      s.transaction_count AS transactionCount, s.total_value AS totalValue, s.median_interval_days AS medianIntervalDays,
      s.interval_sample_count AS intervalSampleCount FROM agg_customer_stats s JOIN dim_customer c
      ON c.merchant_id = s.merchant_id AND c.customer_id = s.customer_id
      WHERE s.merchant_id = ? AND s.artifact_version = ?`,
        )
        .bind(q.merchantId, q.artifactVersion)
        .all<CustomerStatsRow>();
      return result.results;
    },
  };
}
