export interface ServiceItem {
  id: string;
  title: string;
  icon: 'speaker' | 'qr2' | 'hkd';
  badge?: string;
}

export const OVERVIEW_SERVICES: ServiceItem[] = [
  {
    id: 'speaker',
    title: 'Loa thông báo',
    icon: 'speaker',
  },
  {
    id: 'qr2',
    title: 'Nhận QR 2.0',
    icon: 'qr2',
  },
  {
    id: 'hkd',
    title: 'Liên kết TK HKD',
    icon: 'hkd',
  },
];

/**
 * Số liệu tài sản & rút tiền mô phỏng tĩnh ngoài phạm vi MA.01 (không suy diễn từ Payment Fact).
 */
export const MOCK_OVERVIEW_ASSETS = {
  totalAssets: 16_400_000,
  payables: 0,
} as const;

export const MOCK_BANK_WITHDRAW = {
  momoWalletAmount: 4_200_000,
  pocketAmount: 12_200_000,
  freeLimitRemaining: 45_800_000,
} as const;

export interface BusinessReserveItem {
  id: 'paylater' | 'flexible_advance';
  title: string;
  description: string;
  tone: 'pink' | 'amber';
}

export const MOCK_BUSINESS_RESERVES: BusinessReserveItem[] = [
  {
    id: 'paylater',
    title: 'Ví Trả Sau',
    description: 'Không lãi suất, trả sau đến 45 ngày',
    tone: 'pink',
  },
  {
    id: 'flexible_advance',
    title: 'Tạm ứng linh hoạt',
    description: 'Tiền mặt đến 45.000.000 đồng',
    tone: 'amber',
  },
];

export interface NewsPost {
  id: string;
  author: string;
  verified: boolean;
  timeAgo: string;
  content: string;
  posterBadge?: string;
  posterTitle: string;
  posterSub: string;
  posterHighlight: string;
  posterCalendar: string;
  posterDiscount: string;
  ctaText: string;
  likesCount: number;
  commentsCount: number;
  theme: 'red' | 'blue' | 'gold';
}

export const NEWS_POSTS: NewsPost[] = [
  {
    id: 'news-1',
    author: 'Đối tác MoMo',
    verified: true,
    timeAgo: '4d',
    content: '🎉 500.000+ LOA THÔNG BÁO – 500.000+ CHỦ QUÁN RẢNH TAY...',
    posterBadge: 'Tri ân tặng voucher',
    posterTitle: '500.000+ loa bán ra',
    posterSub: 'Tri ân tặng voucher',
    posterHighlight: 'Nhận tiền 50+ ngân hàng',
    posterCalendar: 'THÁNG 11 - THÁNG 12',
    posterDiscount: '50%',
    ctaText: 'Mua nửa giá! ›',
    likesCount: 7,
    commentsCount: 4,
    theme: 'red',
  },
  {
    id: 'news-2',
    author: 'Đối tác MoMo',
    verified: true,
    timeAgo: '1mo',
    content: 'Nâng cấp dịch vụ về ngân hàng tự động giúp giao dịch mượt mà...',
    posterBadge: 'Tính năng mới',
    posterTitle: 'Nâng cấp cộng đồng tự động',
    posterSub: 'Tiết kiệm thời gian quản lý',
    posterHighlight: 'Diễn ra từ 01/11',
    posterCalendar: 'MIỄN PHÍ',
    posterDiscount: '0đ',
    ctaText: 'Khám phá bài viết ›',
    likesCount: 67,
    commentsCount: 12,
    theme: 'blue',
  },
  {
    id: 'news-3',
    author: 'Đối tác MoMo',
    verified: true,
    timeAgo: '2mo',
    content: 'Bí quyết quản lý dòng tiền hiệu quả và sinh lời từ doanh thu...',
    posterBadge: 'Giải pháp tài chính',
    posterTitle: 'Sinh lời từ doanh thu hôm nay',
    posterSub: 'Đặc quyền cho chủ quán',
    posterHighlight: 'Rút tiền tức thì 24/7',
    posterCalendar: 'LÃI SUẤT HẤP DẪN',
    posterDiscount: '6%',
    ctaText: 'Xem chi tiết ›',
    likesCount: 45,
    commentsCount: 8,
    theme: 'gold',
  },
];
