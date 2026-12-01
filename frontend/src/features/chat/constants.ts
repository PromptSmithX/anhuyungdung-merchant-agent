import type { EntryContext } from '@/contracts';

export const DEFAULT_SUGGESTIONS: readonly string[] = [
  'Khách nào sắp rời bỏ?',
  'Có nên giảm giá 15%?',
  'Doanh thu tuần này?',
  'Dự báo tuần sau?',
  'Có gì bất thường không?',
];

export const MONI_SUGGESTIONS: readonly string[] = [
  'Hôm nay cửa hàng bán thế nào?',
  'Khung giờ nào mạnh và chậm nhất?',
  'Nên làm gì để cải thiện khung giờ thấp điểm?',
];

export const CONVERSATION_STORAGE_KEY = 'moni.conversationId';

export const CHAT_MERCHANT_PLACEHOLDER = {
  name: 'NGUYỄN MINH THƯ',
  role: 'Chủ cửa hàng',
  storeName: 'Tiệm Bánh An Nhiên',
} as const;

export function formatShortLocalDate(localDate?: string): string | null {
  if (!localDate || !/^\d{4}-\d{2}-\d{2}$/.test(localDate)) return null;
  const [, month, day] = localDate.split('-');
  return `${day}/${month}`;
}

export function formatFullLocalDate(localDate?: string): string | null {
  if (!localDate || !/^\d{4}-\d{2}-\d{2}$/.test(localDate)) return null;
  const [year, month, day] = localDate.split('-');
  return `${day}/${month}/${year}`;
}

export function getEntryContextChipLabel(ctx: EntryContext): string {
  const shortDate = formatShortLocalDate(ctx.targetDate);
  switch (ctx.source) {
    case 'overview':
      return shortDate ? `Từ: Tổng quan · ${shortDate}` : 'Từ: Tổng quan';
    case 'growth':
      return 'Từ: Tăng trưởng';
    case 'ledger':
      return shortDate ? `Từ: Sổ thu chi · ${shortDate}` : 'Từ: Sổ thu chi';
    case 'ledger_chart':
      return shortDate ? `Từ: Sổ thu chi · ${shortDate}` : 'Từ: Sổ thu chi';
    case 'heatmap':
      if (ctx.hourStart !== undefined && ctx.hourEndExclusive !== undefined) {
        return `Từ: Biểu đồ thứ × giờ · ${ctx.hourStart}h–${ctx.hourEndExclusive}h`;
      }
      return 'Từ: Biểu đồ thứ × giờ';
    case 'customers':
      return 'Từ: Khách hàng cần quan tâm';
    case 'weekly_report':
      return 'Từ: Báo cáo tuần';
  }
}

export function getEntryContextDefaultQuestion(ctx: EntryContext): string {
  const shortDate = formatShortLocalDate(ctx.targetDate);
  switch (ctx.source) {
    case 'overview':
      return 'Hôm nay cửa hàng bán thế nào?';
    case 'growth':
      return 'Tình hình tăng trưởng gần đây của cửa hàng thế nào?';
    case 'ledger':
      return shortDate
        ? `Tổng hợp doanh thu ngày ${shortDate} giúp mình nhé.`
        : 'Tổng hợp doanh thu kỳ đang xem giúp mình nhé.';
    case 'ledger_chart':
      return shortDate
        ? `Ngày ${shortDate} cửa hàng bán thế nào so với cùng thứ các tuần trước?`
        : 'Ngày này cửa hàng bán thế nào so với cùng thứ các tuần trước?';
    case 'heatmap':
      return 'Khung giờ nào mạnh và chậm nhất?';
    case 'customers':
      return 'Nhóm khách hàng cần quan tâm hiện tại ra sao?';
    case 'weekly_report':
      return 'Tóm tắt báo cáo tuần này giúp mình nhé.';
  }
}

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
