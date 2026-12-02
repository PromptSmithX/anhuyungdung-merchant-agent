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
export const ENTRY_CONVERSATIONS_STORAGE_KEY = 'moni.chat.entries.v1';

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
  greetingSuggestions: readonly string[];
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
        greetingSuggestions: [
          goldenHourLabel
            ? `Khung giờ ${goldenHourLabel} hôm nay kinh doanh tốt thế nào em?`
            : 'Hôm nay khung giờ nào bán chạy nhất?',
          'Làm sao để giữ được đà bán này?',
          'Các khung giờ khác hôm nay bán thế nào?',
        ],
        suggestions: [
          { text: 'Làm sao để duy trì đà tăng trưởng này?' },
          { text: 'Các khung giờ khác kinh doanh thế nào?' },
          { text: 'Khung giờ này 7 ngày qua thay đổi thế nào?' },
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
        greetingSuggestions: [
          'Tuần trước cửa hàng bán được bao nhiêu?',
          'Vì sao cuối tuần bán tốt hơn ngày thường?',
          'Tuần trước bán có tốt hơn tuần trước nữa không?',
        ],
        suggestions: [
          { text: 'Vì sao cuối tuần kinh doanh tốt hơn?' },
          { text: 'Khung giờ nào có nhiều lượt trả tiền nhất tuần trước?' },
          { text: 'Tuần trước bán có tốt hơn tuần trước nữa không?' },
        ],
      };
    case 'simulation':
      return {
        topic: 'simulation',
        chipLabel: 'Thử phương án',
        agentLabel: 'Moni AI · Thử phương án kinh doanh',
        greeting: 'Chào chị! Moni có thể cùng chị thử vài phương án để giữ đà bán hàng. Chị muốn bắt đầu từ đâu?',
        starterQuestion: 'Chị nên thử phương án nào để duy trì đà tăng trưởng này?',
        defaultSource: 'ledger_chart',
        greetingSuggestions: [
          'Chị nên thử phương án nào để giữ đà bán hàng?',
          'Có cách nào hút khách mà không cần giảm giá?',
          'Thử giảm giá 5% thì có lời không?',
        ],
        suggestions: [
          { text: 'Nếu giá vốn khoảng 70% giá bán thì lãi được bao nhiêu?' },
          { text: 'Thử giảm giá 5% thì có lời không?' },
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
        greetingSuggestions: [
          'Khung giờ nào bán tốt nhất và chậm nhất trong tuần?',
          'Nên làm gì vào khung giờ 14h–17h?',
          'Ngày thường và cuối tuần khác nhau thế nào?',
        ],
        suggestions: [
          { text: 'Nên làm gì vào khung giờ 14h–17h?' },
          { text: 'Ngày thường và cuối tuần khác nhau thế nào?' },
          { text: 'Thử chạy Happy Hour khung thấp điểm thì có lời không?' },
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
        greetingSuggestions: [
          'Nhóm khách quen nào lâu chưa ghé cửa hàng?',
          'Mức ưu đãi bao nhiêu để mời khách quay lại là hợp lý?',
          'Cần bao nhiêu khách quay lại để hòa vốn?',
        ],
        suggestions: [
          { text: 'Mức ưu đãi bao nhiêu là hợp lý?' },
          { text: 'Cần bao nhiêu khách quay lại để hòa vốn?' },
        ],
      };
    case 'finance_perks': {
      const questions = [
        'Cách tăng hạn mức Vay Nhanh lên 100 triệu?',
        'Ví Trả Sau cửa hàng tính phí thế nào?',
        'Điều kiện để mở Ví Trả Sau cửa hàng là gì?',
      ] as const;
      return {
        topic: 'finance_perks',
        chipLabel: 'Đặc quyền tài chính',
        agentLabel: 'Moni AI · Đặc quyền tài chính',
        greeting: 'Chào chị! Moni tổng hợp các đặc quyền tài chính dành cho cửa hàng. Chị muốn tìm hiểu gói nào?',
        starterQuestion: 'Khám phá đặc quyền tài chính dành riêng cho cửa hàng của mình nhé Moni!',
        defaultSource: 'overview',
        greetingSuggestions: questions,
        suggestions: questions.map((text) => ({ text })),
        staticIntro: 'finance_perks',
      };
    }
    case 'hkd_link': {
      const questions = [
        'Liên kết tài khoản HKD có mất phí không?',
        'Cần giấy tờ gì để xác thực hộ kinh doanh?',
        'Liên kết xong mất bao lâu để nhận tiền về tài khoản?',
      ] as const;
      return {
        topic: 'hkd_link',
        chipLabel: 'Liên kết TK HKD',
        agentLabel: 'Moni AI · Liên kết tài khoản HKD',
        greeting: 'Chào chị! Moni có thể hướng dẫn chị liên kết tài khoản Hộ Kinh Doanh nhanh gọn. Chị cần hỗ trợ bước nào?',
        starterQuestion: 'Hướng dẫn mình cách thêm liên kết tài khoản hộ kinh doanh nhé Moni!',
        defaultSource: 'overview',
        greetingSuggestions: questions,
        suggestions: questions.map((text) => ({ text })),
        staticIntro: 'hkd_link',
      };
    }
    case 'account_guide': {
      const questions = [
        'Thêm nhân viên thu ngân vào cửa hàng thế nào?',
        'Phân quyền cho nhân viên xem doanh thu được không?',
        'Đổi tài khoản nhận tiền của cửa hàng ra sao?',
      ] as const;
      return {
        topic: 'account_guide',
        chipLabel: 'Quản lý cửa hàng & tài khoản',
        agentLabel: 'Moni AI · Quản lý cửa hàng & tài khoản',
        greeting:
          'Chào chị! Moni có thể hướng dẫn chị quản lý cửa hàng, thêm và phân quyền nhân viên, hoặc liên kết và đổi tài khoản nhận tiền. Chị cần hỗ trợ việc gì?',
        starterQuestion: 'Hướng dẫn mình quản lý cửa hàng và phân quyền nhân viên nhé Moni!',
        defaultSource: 'overview',
        greetingSuggestions: questions,
        suggestions: questions.map((text) => ({ text })),
      };
    }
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
