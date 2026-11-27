// data.ts - Mock data và logic tính toán mô phỏng cho tab Tài chính Đối tác MoMo

export interface ProductHighlightRow {
  label: string;
  prefix?: string;
  value: string;
  multiline?: boolean;
}

export interface FinanceProductItem {
  id: 'vay-nhanh' | 'vi-tra-sau' | 'sinh-loi';
  title: string;
  subtitle: string;
  colorTheme: 'orange' | 'purple' | 'red';
  gradientHeader: 'orange' | 'purple' | 'peach';
  highlightBoxBgClass: string;
  highlightBoxBorderClass: string;
  titleColorClass: string;
  valueColorClass: string;
  cardBorderClass: string;
  highlights: ProductHighlightRow[];
  benefits: string[];
  ctaLabel: string;
}

export const FINANCE_PRODUCTS: FinanceProductItem[] = [
  {
    id: 'vay-nhanh',
    title: 'Vay Nhanh',
    subtitle: 'Dùng khi cần tiền mặt',
    colorTheme: 'orange',
    gradientHeader: 'orange',
    highlightBoxBgClass: 'bg-partner-cream',
    highlightBoxBorderClass: 'border-partner-orange/20',
    titleColorClass: 'text-partner-orange',
    valueColorClass: 'text-partner-orange',
    cardBorderClass: 'border-partner-orange/20',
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
        multiline: true,
      },
    ],
    benefits: [
      'Không chứng minh thu nhập',
      'Duyệt nhanh trong 1 phút',
      'Lãi suất thấp hơn đến 35% so với người dùng bình thường',
    ],
    ctaLabel: 'Xem chi tiết →',
  },
  {
    id: 'vi-tra-sau',
    title: 'Ví Trả Sau',
    subtitle: 'Dùng khi cần thanh toán trước, trả sau 45 ngày',
    colorTheme: 'purple',
    gradientHeader: 'purple',
    highlightBoxBgClass: 'bg-brand-surface',
    highlightBoxBorderClass: 'border-brand-border/30',
    titleColorClass: 'text-brand',
    valueColorClass: 'text-brand',
    cardBorderClass: 'border-partner-purple/20',
    highlights: [
      {
        label: 'Hạn mức',
        prefix: 'đến',
        value: '20.000.000đ',
      },
      {
        label: 'Phí dịch vụ',
        prefix: 'chỉ',
        value: '33.000đ/tháng',
      },
    ],
    benefits: [
      'Không hồ sơ, không thủ tục',
      'Mở miễn phí chỉ trong 3 phút',
      'Phí chỉ tính cho tháng có giao dịch',
      'Không phí ẩn, không phí phát sinh',
    ],
    ctaLabel: 'Xem chi tiết →',
  },
  {
    id: 'sinh-loi',
    title: 'Sinh lời từ doanh thu',
    subtitle: 'Tiền vừa sinh lời vừa có thể chi tiêu ngay khi cần',
    colorTheme: 'red',
    gradientHeader: 'peach',
    highlightBoxBgClass: 'bg-partner-cream',
    highlightBoxBorderClass: 'border-partner-red/20',
    titleColorClass: 'text-partner-red',
    valueColorClass: 'text-partner-red',
    cardBorderClass: 'border-partner-red/20',
    highlights: [
      {
        label: 'Lợi nhuận',
        prefix: 'đến',
        value: '4%/năm',
      },
    ],
    benefits: [
      'Nhận tiền lời mỗi ngày',
      'Rút tiền về ngân hàng miễn phí 24/7, hạn mức 3 tỷ/tháng',
      'Chi tiêu bất cứ lúc nào mà không ảnh hưởng tiền lời đã nhận',
    ],
    ctaLabel: 'Xem chi tiết →',
  },
];

/**
 * Lãi suất tháng cố định tính theo công thức trả góp đều (annuity formula)
 * sao cho P = 50.000.000đ, n = 12 tháng -> PMT = 5.143.574đ/tháng, /30 -> 171.452đ/ngày.
 */
export const LOAN_MONTHLY_RATE = 0.03399280267529693;

export interface LoanSimulationResult {
  principal: number;
  months: number;
  monthlyPayment: number;
  dailyPayment: number;
}

export function calculateLoanPayment(principal: number, months: number): LoanSimulationResult {
  const r = LOAN_MONTHLY_RATE;
  const factor = Math.pow(1 + r, months);
  const pmt = Math.round(principal * ((r * factor) / (factor - 1)));
  const daily = Math.round(pmt / 30);
  return {
    principal,
    months,
    monthlyPayment: pmt,
    dailyPayment: daily,
  };
}

export const PAY_LATER_SERVICE_FEE = 33000;

export interface PayLaterSimulationResult {
  spendingAmount: number;
  serviceFee: number;
  totalPayment: number;
}

export function calculatePayLater(spendingAmount: number): PayLaterSimulationResult {
  return {
    spendingAmount,
    serviceFee: PAY_LATER_SERVICE_FEE,
    totalPayment: spendingAmount + PAY_LATER_SERVICE_FEE,
  };
}

export const PROFIT_ANNUAL_RATE = 0.04; // 4%/năm

export interface ProfitSimulationResult {
  monthlyRevenue: number;
  days: number;
  profit: number;
  totalAmount: number;
}

export function calculateProfit(monthlyRevenue: number, days: number): ProfitSimulationResult {
  const profit = Math.round((monthlyRevenue * PROFIT_ANNUAL_RATE * days) / 365);
  return {
    monthlyRevenue,
    days,
    profit,
    totalAmount: monthlyRevenue + profit,
  };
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
  'Ví Trả Sau, Vay Nhanh và Túi Thần Tài là sản phẩm do các Đối tác Tài chính cung cấp thông qua Ứng dụng MoMo. Việc bạn có thỏa điều kiện đăng ký và sử dụng từng dịch vụ trên hay không phụ thuộc vào quyết định của các Đối tác Tài chính.';
