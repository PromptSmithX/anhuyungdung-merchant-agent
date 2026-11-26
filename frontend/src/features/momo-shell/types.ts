import React from 'react';
import {
  IconWalletTopup,
  IconReceiveMoney,
  IconQrScan,
  IconUtilityWallet,
  IconTransferMoney,
  IconBankBuilding,
  IconReceiptBill,
  IconPhoneTopup,
  IconSimCard,
  IconCommunity,
  IconGoldPouch,
  IconPaylater,
  IconHouseLoan,
  IconPopcorn,
  IconSuitcase,
  IconGridMore,
  IconShieldSecurity,
  IconCoinMomo,
  IconChecklistBank,
  IconChecklistLink,
  IconChecklistTopup,
  IconChecklistExplore,
} from '@/ui/icons';

export interface TopActionItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export const DEFAULT_TOP_ACTIONS: TopActionItem[] = [
  {
    id: 'topup',
    label: 'Nạp/Rút',
    icon: React.createElement(IconWalletTopup, { size: 24, className: 'text-brand' }),
  },
  {
    id: 'receive',
    label: 'Nhận tiền',
    icon: React.createElement(IconReceiveMoney, { size: 24, className: 'text-brand' }),
  },
  {
    id: 'qr',
    label: 'QR Thanh toán',
    icon: React.createElement(IconQrScan, { size: 24, className: 'text-brand' }),
  },
  {
    id: 'utility',
    label: 'Ví tiện ích',
    icon: React.createElement(IconUtilityWallet, { size: 24, className: 'text-brand' }),
  },
];

export interface QuickActionItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}

export const DEFAULT_QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'transfer',
    label: 'Chuyển tiền',
    icon: React.createElement(IconTransferMoney, { size: 36 }),
  },
  {
    id: 'bank_transfer',
    label: 'Chuyển tiền\nNgân hàng',
    icon: React.createElement(IconBankBuilding, { size: 36 }),
  },
  {
    id: 'bill',
    label: 'Thanh toán\nhóa đơn',
    icon: React.createElement(IconReceiptBill, { size: 36 }),
  },
  {
    id: 'topup_tel',
    label: 'Nạp tiền\nđiện thoại',
    icon: React.createElement(IconPhoneTopup, { size: 36 }),
  },
  {
    id: 'data',
    label: 'Data 4G/5G',
    icon: React.createElement(IconSimCard, { size: 36 }),
  },
  {
    id: 'community',
    label: 'Cộng đồng',
    icon: React.createElement(IconCommunity, { size: 36 }),
  },
  {
    id: 'gold_pouch',
    label: 'Túi Thần Tài',
    icon: React.createElement(IconGoldPouch, { size: 36 }),
  },
  {
    id: 'paylater',
    label: 'Ví Trả Sau',
    icon: React.createElement(IconPaylater, { size: 36 }),
  },
  {
    id: 'loan',
    label: 'Thanh toán\nkhoản vay',
    icon: React.createElement(IconHouseLoan, { size: 36 }),
  },
  {
    id: 'movie',
    label: 'Mua vé\nxem phim',
    icon: React.createElement(IconPopcorn, { size: 36 }),
  },
  {
    id: 'travel',
    label: 'Du lịch -\nĐi lại',
    icon: React.createElement(IconSuitcase, { size: 36 }),
  },
  {
    id: 'more',
    label: 'Xem thêm\ndịch vụ',
    icon: React.createElement(IconGridMore, { size: 36 }),
  },
];

export interface RecommendedItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  badgeColor?: 'accent' | 'brand' | 'success';
  icon: React.ReactNode;
}

export const DEFAULT_RECOMMENDED: RecommendedItem[] = [
  {
    id: 'quick_loan',
    title: 'Vay Nhanh',
    subtitle: 'Duyệt sau 1 phút',
    badge: 'Duyệt 1p',
    badgeColor: 'accent',
    icon: React.createElement(IconHouseLoan, { size: 32 }),
  },
  {
    id: 'mutual_fund',
    title: 'Đầu tư Quỹ',
    subtitle: 'Chỉ từ 10.000đ',
    badge: 'Sinh lời',
    badgeColor: 'success',
    icon: React.createElement(IconGoldPouch, { size: 32 }),
  },
  {
    id: 'credit_score',
    title: 'Điểm tín dụng',
    subtitle: 'Kiểm tra miễn phí',
    badge: 'Miễn phí',
    badgeColor: 'brand',
    icon: React.createElement(IconShieldSecurity, { size: 32 }),
  },
  {
    id: 'fast_finance',
    title: 'Tài chính 24/7',
    subtitle: 'Dịch vụ tiền mặt',
    badge: 'Mới',
    badgeColor: 'accent',
    icon: React.createElement(IconUtilityWallet, { size: 32 }),
  },
  {
    id: 'vietlott',
    title: 'Vé Vietlott',
    subtitle: 'Giải thưởng tiền tỷ',
    badge: 'Cơ hội',
    badgeColor: 'brand',
    icon: React.createElement(IconCoinMomo, { size: 32 }),
  },
];

export interface PromoItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  ctaText?: string;
  tone?: 'pink' | 'gold';
}

export const DEFAULT_PROMOS: PromoItem[] = [
  {
    id: 'paylater_promo',
    tag: 'Ưu đãi đặc quyền',
    title: 'Mở Ví Trả Sau\nNhận voucher 100K',
    description: 'Chi tiêu trước, trả sau 0% lãi',
    ctaText: 'Vào xem',
    tone: 'pink',
  },
  {
    id: 'gold_pouch_promo',
    tag: 'Tích lũy tài chính',
    title: 'Túi Thần Tài\nSinh lời 4%/năm',
    description: 'Rút tiền miễn phí mọi lúc',
    ctaText: 'Vào xem',
    tone: 'gold',
  },
];

export interface MovieItem {
  id: string;
  title: string;
  genre: string;
  rating: number;
  ageBadge: string;
  gradient: string;
  posterGraphic: React.ReactNode;
}

export interface ChecklistItem {
  id: string;
  title: string;
  subtitle: string;
  actionText?: string;
  icon: React.ReactNode;
}

export const DEFAULT_CHECKLIST_ITEMS: ChecklistItem[] = [
  {
    id: 'kyc',
    title: 'Xác thực tài khoản',
    subtitle: 'Tăng hạn mức giao dịch lên 100.000.000đ',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistBank, { size: 28 }),
  },
  {
    id: 'link_bank',
    title: 'Liên kết ngân hàng',
    subtitle: 'Nạp và rút tiền miễn phí mọi lúc mọi nơi',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistLink, { size: 28 }),
  },
  {
    id: 'topup',
    title: 'Nạp tiền vào MoMo',
    subtitle: 'Trải nghiệm tiện ích thanh toán đỉnh cao',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistTopup, { size: 28 }),
  },
  {
    id: 'explore',
    title: 'Khám phá dịch vụ',
    subtitle: 'Hàng ngàn ưu đãi hấp dẫn đang chờ bạn',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistExplore, { size: 28 }),
  },
];
