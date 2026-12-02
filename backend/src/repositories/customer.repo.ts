import type { CustomerStatsRepo, CustomerStatsRow, CustomerTransactionRow } from '../domain/ports';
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
    async getCustomerTransactions(q) {
      if (q.customerIds.length === 0) return [];
      const result = await db
        .prepare(
          `SELECT transaction_at AS transactionAt, amount_vnd AS amountVnd
           FROM fact_payment_transaction
           WHERE merchant_id = ?
             AND status = 'success'
             AND customer_id IN (SELECT value FROM json_each(?))
             AND transaction_at >= ?
             AND transaction_at < ?`,
        )
        .bind(q.merchantId, JSON.stringify(q.customerIds), q.startUtc, q.endUtcExclusive)
        .all<CustomerTransactionRow>();
      return result.results;
    },
  };
}
