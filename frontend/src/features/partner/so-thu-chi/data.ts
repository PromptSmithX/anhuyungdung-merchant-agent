export type LedgerPeriod = 'today' | 'week' | 'month' | 'custom';

export interface LedgerPeriodOption {
  id: LedgerPeriod;
  label: string;
}

export const LEDGER_PERIOD_OPTIONS: LedgerPeriodOption[] = [
  { id: 'today', label: 'Hôm nay' },
  { id: 'week', label: 'Tuần này' },
  { id: 'month', label: 'Tháng này' },
  { id: 'custom', label: 'Tùy chỉnh' },
];

export interface RevenueBreakdown {
  income: number;
  expense: number;
  transactionCount: number;
}

export const MOCK_REVENUE_BREAKDOWN: RevenueBreakdown = {
  income: 0,
  expense: 0,
  transactionCount: 0,
};

export interface AiSuggestionItem {
  id: string;
  line1: string;
  line2Bold: string;
  hasBulb?: boolean;
}

export const AI_SUGGESTION_CHIPS: AiSuggestionItem[] = [
  {
    id: 'today-report',
    line1: 'Báo cáo doanh',
    line2Bold: 'thu hôm nay',
  },
  {
    id: 'store-tips',
    line1: 'Mẹo cho',
    line2Bold: 'chủ cửa hàng',
    hasBulb: true,
  },
  {
    id: 'month-analysis',
    line1: 'Phân tích doanh',
    line2Bold: 'thu tháng 10/2026',
  },
];
