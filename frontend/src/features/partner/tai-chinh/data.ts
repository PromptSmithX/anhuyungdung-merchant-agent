import { z } from 'zod';

export const FinanceProductHighlightSchema = z.object({
  label: z.string(),
  prefix: z.string().optional(),
  value: z.string(),
  multiline: z.boolean().optional(),
});
export type ProductHighlightRow = z.infer<typeof FinanceProductHighlightSchema>;

export const FinanceProductSchema = z.object({
  id: z.enum(['vay-nhanh', 'vi-tra-sau']),
  title: z.string(),
  subtitle: z.string(),
  colorTheme: z.enum(['teal', 'pink']),
  gradientHeader: z.enum(['peach', 'pink']),
  highlightBoxBgClass: z.string(),
  titleColorClass: z.string(),
  valueColorClass: z.string(),
  cardBorderClass: z.string(),
  highlights: z.array(FinanceProductHighlightSchema),
  benefits: z.array(z.string()),
  ctaLabel: z.string(),
});
export type FinanceProductItem = z.infer<typeof FinanceProductSchema>;

export const FINANCE_PRODUCTS: FinanceProductItem[] = z.array(FinanceProductSchema).parse([
  {
    id: 'vay-nhanh',
    title: 'Vay Nhanh',
    subtitle: 'Dùng khi cần tiền mặt',
    colorTheme: 'teal',
    gradientHeader: 'peach',
    highlightBoxBgClass: 'bg-bg',
    titleColorClass: 'text-partner-teal',
    valueColorClass: 'text-partner-teal',
    cardBorderClass: 'border-border',
    highlights: [
      {
        label: 'Tiền mặt',
        prefix: 'đến',
        value: '45.000.000đ',
      },
      {
        label: 'Lãi suất',
        prefix: 'từ',
        value: '1.91%/tháng',
      },
    ],
    benefits: [
      'Không chứng minh thu nhập',
      'Duyệt nhanh trong 1 phút',
      'Lãi suất thấp hơn đến 35%',
    ],
    ctaLabel: 'Xem chi tiết',
  },
  {
    id: 'vi-tra-sau',
    title: 'Ví Trả Sau',
    subtitle: 'Dùng trước trả sau linh hoạt',
    colorTheme: 'pink',
    gradientHeader: 'pink',
    highlightBoxBgClass: 'bg-bg',
    titleColorClass: 'text-brand',
    valueColorClass: 'text-brand',
    cardBorderClass: 'border-border',
    highlights: [
      {
        label: 'Hạn mức',
        value: '7.000.000đ',
      },
      {
        label: 'Phí dịch vụ',
        value: '0đ đến 45 ngày',
      },
    ],
    benefits: [
      'Không lãi suất đến 45 ngày',
      'Mở khóa thanh toán nhập hàng',
      'Quản lý chi tiêu tách bạch',
    ],
    ctaLabel: 'Xem chi tiết',
  },
]);

export const LoanTabSchema = z.enum(['tra-gop', 'ung-nhanh']);
export type LoanTab = z.infer<typeof LoanTabSchema>;

export const LoanTermSchema = z.union([z.literal(12), z.literal(24)]);
export type LoanTermMonths = z.infer<typeof LoanTermSchema>;

export const LoanSimulationResultSchema = z.object({
  tab: LoanTabSchema,
  typeLabel: z.string(),
  principal: z.number().positive(),
  months: LoanTermSchema,
  monthlyPayment: z.number().positive(),
  dailyPayment: z.number().positive(),
});
export type LoanSimulationResult = z.infer<typeof LoanSimulationResultSchema>;

const LOAN_SIMULATION_PRESETS: Record<
  LoanTab,
  {
    typeLabel: string;
    principal: number;
    terms: Record<LoanTermMonths, { monthlyPayment: number; dailyPayment: number }>;
  }
> = {
  'tra-gop': {
    typeLabel: 'Vay nhanh',
    principal: 50_000_000,
    terms: {
      12: { monthlyPayment: 5_143_574, dailyPayment: 171_452 },
      24: { monthlyPayment: 2_890_000, dailyPayment: 96_333 },
    },
  },
  'ung-nhanh': {
    typeLabel: 'Ứng nhanh',
    principal: 5_000_000,
    terms: {
      12: { monthlyPayment: 485_000, dailyPayment: 16_166 },
      24: { monthlyPayment: 265_000, dailyPayment: 8_833 },
    },
  },
};

export function getLoanSimulation(
  tab: LoanTab,
  months: LoanTermMonths
): LoanSimulationResult {
  const preset = LOAN_SIMULATION_PRESETS[tab];
  const termValues = preset.terms[months];
  return LoanSimulationResultSchema.parse({
    tab,
    typeLabel: preset.typeLabel,
    principal: preset.principal,
    months,
    monthlyPayment: termValues.monthlyPayment,
    dailyPayment: termValues.dailyPayment,
  });
}

export interface PrivilegeConditionItem {
  id: string;
  iconType: 'user' | 'speaker';
  text: string;
}

export const PRIVILEGE_CONDITIONS: PrivilegeConditionItem[] = [
  {
    id: 'verify',
    iconType: 'user',
    text: 'Cửa hàng đã được xác thực thông tin trên MoMo.',
  },
  {
    id: 'speaker',
    iconType: 'speaker',
    text: 'Có doanh thu đều đặn qua Loa thông báo chuyển khoản MoMo hàng tháng.',
  },
];

export const DISCLAIMER_TEXT =
  'Ví Trả Sau, Vay Nhanh và Túi Thần Tài là sản phẩm do các Đối tác Tài chính cung cấp thông qua Ứng dụng MoMo.';
