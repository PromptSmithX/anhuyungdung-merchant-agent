import type { MerchantRepo } from '../domain/ports';
export function createD1MerchantRepo(db: D1Database): MerchantRepo {
  return {
    async getMerchant(merchantId) {
      const r = await db
        .prepare(
          `SELECT merchant_id, display_name, category, timezone, opening_hour,
                  closing_hour, business_context
           FROM dim_merchant WHERE merchant_id = ?`,
        )
        .bind(merchantId)
        .first<{
          merchant_id: string;
          display_name: string;
          category: string;
          timezone: string;
          opening_hour: number;
          closing_hour: number;
          business_context: string;
        }>();
      return r
        ? {
            merchantId: r.merchant_id,
            displayName: r.display_name,
            category: r.category,
            timezone: r.timezone,
            openingHour: r.opening_hour,
            closingHour: r.closing_hour,
            businessContext: JSON.parse(r.business_context) as Record<string, unknown>,
          }
        : null;
    },
  };
}
