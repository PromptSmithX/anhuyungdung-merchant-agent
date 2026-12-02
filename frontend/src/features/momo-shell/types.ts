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
  IconCommunity,
  IconGoldPouch,
  IconPaylater,
  IconHouseLoan,
  IconPopcorn,
  IconSuitcase,
  IconGridMore,
  IconChecklistBank,
  IconChecklistLink,
  IconChecklistTopup,
  IconChecklistExplore,
  IconMomoBusiness,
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
    id: 'utility_wallet',
    label: 'Ví tiện ích',
    icon: React.createElement(IconUtilityWallet, { size: 24, className: 'text-brand' }),
  },
];

export interface QuickActionItem {
  id: string;
  label: string;
  icon: React.ReactNode;
  highlight?: boolean;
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
    id: 'partner',
    label: 'Đối tác MoMo',
    icon: React.createElement(IconMomoBusiness, { size: 36 }),
    highlight: true,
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
    // Nhóm người hồng có đồng xu vàng
    icon: React.createElement(
      'svg',
      { viewBox: '0 0 36 36', className: 'w-9 h-9 fill-none', 'aria-hidden': 'true' },
      React.createElement('circle', { cx: '14', cy: '13', r: '4.5', fill: 'var(--color-brand)' }),
      React.createElement('path', { d: 'M6 27 C6 21.5, 9.5 19, 14 19 C18.5 19, 22 21.5, 22 27 Z', fill: 'var(--color-brand)' }),
      React.createElement('circle', { cx: '24', cy: '14', r: '3.5', fill: 'var(--color-brand)', opacity: '0.75' }),
      React.createElement('path', { d: 'M19 27 C19.5 23.5, 22 22, 25 22 C28 22, 30.5 23.5, 31 27 Z', fill: 'var(--color-brand)', opacity: '0.75' }),
      React.createElement('circle', { cx: '25', cy: '9', r: '5', fill: 'var(--color-accent)' }),
      React.createElement('circle', { cx: '25', cy: '9', r: '3.5', stroke: 'var(--color-surface)', strokeWidth: '1' }),
      React.createElement('path', { d: 'M25 6.5 V11.5', stroke: 'var(--color-surface)', strokeWidth: '1', strokeLinecap: 'round' })
    ),
  },
  {
    id: 'credit_score',
    title: 'Kiểm tra\nĐiểm tín d…',
    // Logo chữ CIC xanh-đỏ đơn giản
    icon: React.createElement(
      'svg',
      { viewBox: '0 0 36 36', className: 'w-9 h-9 fill-none', 'aria-hidden': 'true' },
      React.createElement('rect', { x: '2', y: '6', width: '32', height: '24', rx: '6', fill: 'var(--color-surface)', stroke: 'var(--color-border)', strokeWidth: '1.5' }),
      React.createElement('text', { x: '5', y: '23', fill: 'var(--color-link)', fontSize: '12', fontWeight: 'bold', fontFamily: 'sans-serif' }, 'C'),
      React.createElement('text', { x: '16', y: '23', fill: 'var(--color-danger)', fontSize: '12', fontWeight: 'bold', fontFamily: 'sans-serif' }, 'I'),
      React.createElement('text', { x: '22', y: '23', fill: 'var(--color-link)', fontSize: '12', fontWeight: 'bold', fontFamily: 'sans-serif' }, 'C')
    ),
  },
  {
    id: 'fast_finance',
    title: 'Tài chính\nsiêu tốc',
    icon: React.createElement(IconUtilityWallet, { size: 36 }),
  },
  {
    id: 'vietlott',
    title: 'Vietlott\nSMS',
    // Vòng tròn đỏ viền xám chữ SMS
    icon: React.createElement(
      'svg',
      { viewBox: '0 0 36 36', className: 'w-9 h-9 fill-none', 'aria-hidden': 'true' },
      React.createElement('circle', { cx: '18', cy: '18', r: '15', fill: 'var(--color-danger)', stroke: 'var(--color-border)', strokeWidth: '2' }),
      React.createElement('text', { x: '18', y: '22', textAnchor: 'middle', fill: 'var(--color-surface)', fontSize: '9', fontWeight: 'bold', fontFamily: 'sans-serif', letterSpacing: '0.5' }, 'SMS')
    ),
  },
];

export interface PromoItem {
  id: string;
  bannerLine1: string;
  bannerLine2: string;
  bannerSubtitle: string;
  bannerTag: string;
  title: string;
  subtitle: string;
  ctaText?: string;
}

export const DEFAULT_PROMOS: PromoItem[] = [
  {
    id: 'paylater_promo',
    bannerLine1: 'Bạn thuộc hệ',
    bannerLine2: 'xài app thế nào?',
    bannerSubtitle: 'Khám phá ngay phong cách của bạn',
    bannerTag: 'Tài chính thông minh',
    title: 'Mở Ví Trả Sau nhận voucher 100K',
    subtitle: 'Áp dụng cho mọi dịch vụ MoMo',
    ctaText: 'Vào xem',
  },
  {
    id: 'gold_pouch_promo',
    bannerLine1: 'Tích lũy mỗi ngày',
    bannerLine2: 'nhận lãi tự động',
    bannerSubtitle: 'Sinh lời hấp dẫn đến 4%/năm',
    bannerTag: 'Tích lũy tài chính',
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
    icon: React.createElement(IconChecklistBank, { size: 24 }),
  },
  {
    id: 'link_bank',
    title: 'Liên kết ngân hàng',
    subtitle: 'Liên kết để bắt đầu sử dụng',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistLink, { size: 24 }),
  },
  {
    id: 'topup',
    title: 'Nạp tiền vào ví',
    subtitle: 'Để nhận thêm quà từ MoMo',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistTopup, { size: 24 }),
  },
  {
    id: 'explore',
    title: 'Khám phá dịch vụ',
    subtitle: 'Mọi nhu cầu cuộc sống',
    actionText: 'Xem ngay',
    icon: React.createElement(IconChecklistExplore, { size: 24 }),
  },
];
