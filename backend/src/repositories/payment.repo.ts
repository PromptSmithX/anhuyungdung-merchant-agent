export interface RecentPaymentRow {
  transactionAt: string;
  localDate: string;
  localTime: string;
  amount: number;
  channelLabel: string;
}

export interface PaymentRepo {
  getRecentPayments(q: {
    merchantId: string;
    beforeUtc: string;
    timezone: string;
    limit: number;
  }): Promise<RecentPaymentRow[]>;
}

function toLocalDateTimeParts(
  isoUtc: string,
  timezone: string,
): { localDate: string; localTime: string } {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const parts = Object.fromEntries(fmt.formatToParts(new Date(isoUtc)).map((p) => [p.type, p.value]));
  return {
    localDate: `${parts.year}-${parts.month}-${parts.day}`,
    localTime: `${parts.hour}:${parts.minute}`,
  };
}

export function createD1PaymentRepo(db: D1Database): PaymentRepo {
  return {
    async getRecentPayments(q) {
      const limit = Math.max(1, Math.min(20, Math.floor(q.limit)));
      const result = await db
        .prepare(
          `SELECT transaction_at, amount_vnd
           FROM fact_payment_transaction
           WHERE merchant_id = ? AND status = 'success' AND transaction_at < ?
           ORDER BY transaction_at DESC
           LIMIT ?`,
        )
        .bind(q.merchantId, q.beforeUtc, limit)
        .all<{ transaction_at: string; amount_vnd: number }>();

      return result.results.map((r) => {
        const { localDate, localTime } = toLocalDateTimeParts(r.transaction_at, q.timezone);
        return {
          transactionAt: r.transaction_at,
          localDate,
          localTime,
          amount: r.amount_vnd,
          channelLabel: 'Nhận tiền qua QR',
        };
      });
    },
  };
}
