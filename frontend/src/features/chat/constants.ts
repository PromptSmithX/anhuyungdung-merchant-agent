import type { ChatTopic, EntryContext } from '@/contracts';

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
export const TOPIC_CONVERSATIONS_STORAGE_KEY = 'moni.chat.topics.v1';

export interface TopicFollowUpSuggestion {
  text: string;
}

export type StaticIntroKind = 'finance_perks' | 'hkd_link';

export interface TopicConfig {
  topic: ChatTopic;
  chipLabel: string;
  agentLabel: string;
  greeting: string;
  starterQuestion: string;
  defaultSource: EntryContext['source'];
  suggestions: readonly TopicFollowUpSuggestion[];
  staticIntro?: StaticIntroKind;
}

export function formatGoldenHourLabel(ctx: EntryContext | null | undefined): string | null {
  if (!ctx || ctx.hourStart === undefined || ctx.hourEndExclusive === undefined) {
    return null;
  }
  return `${ctx.hourStart}h–${ctx.hourEndExclusive}h`;
}

export function getTopicConfig(
  topic: ChatTopic,
  goldenHourLabel?: string | null
): TopicConfig {
  switch (topic) {
    case 'golden_hour':
      return {
        topic: 'golden_hour',
        chipLabel: goldenHourLabel ? `Khung giờ ${goldenHourLabel}` : 'Khung giờ vàng',
        agentLabel: 'Moni AI · Khung giờ tăng trưởng',
        greeting: 'Chào chị! Hôm nay chị muốn Moni xem giúp điều gì về cửa hàng?',
        starterQuestion: goldenHourLabel
          ? `Khung giờ ${goldenHourLabel} hôm nay kinh doanh tốt thế nào em?`
          : 'Hôm nay khung giờ nào kinh doanh tốt nhất em?',
        defaultSource: 'overview',
        suggestions: [
          { text: 'Làm sao để duy trì đà tăng trưởng này?' },
          { text: 'Các khung giờ khác kinh doanh thế nào?' },
          { text: 'So sánh khung giờ này trong 7 ngày qua.' },
        ],
      };
    case 'weekly_report':
      return {
        topic: 'weekly_report',
        chipLabel: 'Tuần trước',
        agentLabel: 'Moni AI · Báo cáo tuần',
        greeting: 'Chào chị! Moni đã sẵn sàng tóm tắt tình hình bán hàng tuần qua. Chị muốn xem điểm nào trước?',
        starterQuestion: 'Tổng hợp tình hình kinh doanh tuần trước giúp chị nhé!',
        defaultSource: 'weekly_report',
        suggestions: [
          { text: 'Vì sao cuối tuần kinh doanh tốt hơn?' },
          { text: 'Khung giờ nào có nhiều giao dịch nhất tuần trước?' },
          { text: 'So sánh với tuần liền trước.' },
        ],
      };
    case 'simulation':
      return {
        topic: 'simulation',
        chipLabel: 'Mô phỏng phương án',
        agentLabel: 'Moni AI · Mô phỏng phương án',
        greeting: 'Chào chị! Moni có thể cùng chị thử vài phương án để giữ đà bán hàng. Chị muốn bắt đầu từ đâu?',
        starterQuestion: 'Chị nên thử phương án nào để duy trì đà tăng trưởng này?',
        defaultSource: 'ledger_chart',
        suggestions: [
          { text: 'Giá vốn của chị khoảng 70% giá bán.' },
          { text: 'Thử phương án giảm giá 5%.' },
          { text: 'Có phương án nào không cần giảm giá không?' },
        ],
      };
    case 'heatmap':
      return {
        topic: 'heatmap',
        chipLabel: 'Heatmap Thứ × Giờ',
        agentLabel: 'Moni AI · Phân tích Heatmap',
        greeting: 'Chào chị! Moni có thể chỉ ra các khung giờ cao điểm và thấp điểm trong tuần. Chị muốn xem phần nào?',
        starterQuestion: 'Biểu đồ này cho chị biết điều gì về các khung giờ kinh doanh?',
        defaultSource: 'heatmap',
        suggestions: [
          { text: 'Nên làm gì vào khung giờ 14h–17h?' },
          { text: 'So sánh hoạt động ngày thường và cuối tuần.' },
          { text: 'Thử mô phỏng chương trình Happy Hour.' },
        ],
      };
    case 'customers':
      return {
        topic: 'customers',
        chipLabel: 'Khách cần quan tâm',
        agentLabel: 'Moni AI · Khách hàng cần quan tâm',
        greeting: 'Chào chị! Moni giúp chị rà lại nhóm khách quen lâu chưa ghé cửa hàng. Chị muốn xem thông tin gì trước?',
        starterQuestion: 'Cho chị biết thêm về nhóm khách quen lâu chưa quay lại nhé!',
        defaultSource: 'customers',
        suggestions: [
          { text: 'Mức ưu đãi bao nhiêu là hợp lý?' },
          { text: 'Cần bao nhiêu khách quay lại để hòa vốn?' },
        ],
      };
    case 'finance_perks':
      return {
        topic: 'finance_perks',
        chipLabel: 'Đặc quyền tài chính',
        agentLabel: 'Moni AI · Đặc quyền tài chính',
        greeting: 'Chào chị! Moni tổng hợp các đặc quyền tài chính dành cho cửa hàng. Chị muốn tìm hiểu gói nào?',
        starterQuestion: 'Khám phá đặc quyền tài chính dành riêng cho cửa hàng của mình nhé Moni!',
        defaultSource: 'overview',
        suggestions: [
          { text: 'Cách tăng hạn mức Vay Nhanh lên 100 triệu?' },
          { text: 'Ví Trả Sau cửa hàng tính phí thế nào?' },
        ],
        staticIntro: 'finance_perks',
      };
    case 'hkd_link':
      return {
        topic: 'hkd_link',
        chipLabel: 'Liên kết TK HKD',
        agentLabel: 'Moni AI · Liên kết tài khoản HKD',
        greeting: 'Chào chị! Moni có thể hướng dẫn chị liên kết tài khoản Hộ Kinh Doanh nhanh gọn. Chị cần hỗ trợ bước nào?',
        starterQuestion: 'Hướng dẫn mình cách thêm liên kết tài khoản hộ kinh doanh nhé Moni!',
        defaultSource: 'overview',
        suggestions: [
          { text: 'Liên kết tài khoản HKD có mất phí không?' },
          { text: 'Cần giấy tờ gì để xác thực hộ kinh doanh?' },
        ],
        staticIntro: 'hkd_link',
      };
  }
}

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
