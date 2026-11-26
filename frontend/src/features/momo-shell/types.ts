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
  icon: React.ReactNode;
}

export const DEFAULT_RECOMMENDED: RecommendedItem[] = [
  {
    id: 'quick_loan',
    title: 'Vay Nhanh',
    icon: React.createElement(IconHouseLoan, { size: 36 }),
  },
  {
    id: 'mutual_fund',
    title: 'Quỹ',
    icon: React.createElement(IconGoldPouch, { size: 36 }),
  },
  {
    id: 'credit_score',
    title: 'Kiểm tra\nĐiểm tín d…',
    icon: React.createElement(IconShieldSecurity, { size: 36 }),
  },
  {
    id: 'fast_finance',
    title: 'Tài chính\nsiêu tốc',
    icon: React.createElement(IconUtilityWallet, { size: 36 }),
  },
  {
    id: 'vietlott',
    title: 'Vietlott\nSMS',
    icon: React.createElement(IconReceiptBill, { size: 36 }),
  },
];

export interface PromoItem {
  id: string;
  bannerTitle: string;
  bannerSubtitle: string;
  title: string;
  subtitle: string;
  ctaText?: string;
}

export const DEFAULT_PROMOS: PromoItem[] = [
  {
    id: 'paylater_promo',
    bannerTitle: 'ƯU ĐÃI ĐẶC QUYỀN\nVÍ TRẢ SAU',
    bannerSubtitle: 'Mua trước trả sau 0% lãi',
    title: 'Mở Ví Trả Sau nhận voucher 100K',
    subtitle: 'Áp dụng cho mọi dịch vụ MoMo',
    ctaText: 'Vào xem',
  },
  {
    id: 'gold_pouch_promo',
    bannerTitle: 'TÍCH LŨY MỖI NGÀY\nTÚI THẦN TÀI',
    bannerSubtitle: 'Sinh lời hấp dẫn đến 4%/năm',
    title: 'Túi Thần Tài sinh lời mỗi ngày',
    subtitle: 'Nạp rút linh hoạt tức thì',
    ctaText: 'Vào xem',
  },
];

export interface MovieItem {
  id: string;
  title: string;
  ratingText: string;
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
    title: 'Mở tài khoản',
    subtitle: 'Bảo mật, chỉ trong 3 phút',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistBank, { size: 28 }),
  },
  {
    id: 'link_bank',
    title: 'Liên kết ngân hàng',
    subtitle: 'Liên kết để bắt đầu sử dụng',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistLink, { size: 28 }),
  },
  {
    id: 'topup',
    title: 'Nạp tiền vào ví',
    subtitle: 'Để nhận thêm quà từ MoMo',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistTopup, { size: 28 }),
  },
  {
    id: 'explore',
    title: 'Khám phá dịch vụ',
    subtitle: 'Mọi nhu cầu cuộc sống',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistExplore, { size: 28 }),
  },
];
