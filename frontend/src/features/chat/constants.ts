export const DEFAULT_SUGGESTIONS: readonly string[] = [
  'Khách nào sắp rời bỏ?',
  'Có nên giảm giá 15%?',
  'Doanh thu tuần này?',
  'Dự báo tuần sau?',
  'Có gì bất thường không?',
];

export function getToolDetailRoute(name: string): string | null {
  switch (name) {
    case 'simulate_promo':
    case 'draft_campaign':
      return '/recommendations/rec-vip-winback';
    case 'customers_at_risk':
    case 'customer_value':
    case 'segment_customers':
      return '/customers';
    case 'morning_brief':
    case 'get_kpis':
    case 'forecast':
    case 'detect_anomaly':
      return '/insights';
    case 'measure_campaign':
      return '/campaigns/cmp-2026-10';
    default:
      return null;
  }
}
