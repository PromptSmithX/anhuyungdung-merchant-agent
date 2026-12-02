import type { ComponentType } from 'react';
import type { IconProps } from '@/ui/icons/types';
import {
  IconAccountShield,
  IconAccountStore,
  IconAccountPayLater,
  IconAccountGlobal,
  IconAccountTax,
  IconAccountStaff,
  IconAccountReceiveMoney,
  IconAccountNotification,
  IconAccountFaq,
  IconAccountLifebuoy,
  IconAccountHistory,
} from '@/ui/icons/partner/AccountIcons';

export interface AccountMenuItem {
  id: string;
  title: string;
  icon: ComponentType<IconProps>;
  to?: string;
  hasRedDot?: boolean;
  chip?: {
    text: string;
    variant: 'gold' | 'teal';
  };
  badge?: {
    text: string;
    variant: 'accent';
  };
}

export interface AccountMenuSectionData {
  id: string;
  title: string;
  items: AccountMenuItem[];
}

/**
 * 5 nhóm menu data-driven của tab "Tài khoản" miniapp Đối tác MoMo.
 */
export const ACCOUNT_MENU_SECTIONS: AccountMenuSectionData[] = [
  {
    id: 'account-management',
    title: 'Quản lý tài khoản',
    items: [
      {
        id: 'security',
        title: 'Đăng nhập và bảo mật',
        icon: IconAccountShield,
      },
      {
        id: 'store',
        title: 'Quản lý cửa hàng',
        icon: IconAccountStore,
      },
    ],
  },
  {
    id: 'payment-management',
    title: 'Quản lý thanh toán',
    items: [
      {
        id: 'paylater',
        title: 'Ví Trả Sau',
        icon: IconAccountPayLater,
        chip: {
          text: 'Đã duyệt',
          variant: 'teal',
        },
      },
      {
        id: 'global-payment',
        title: 'Thanh toán quốc tế',
        icon: IconAccountGlobal,
        badge: {
          text: 'Mới',
          variant: 'accent',
        },
      },
    ],
  },
  {
    id: 'business-profile',
    title: 'Hồ sơ doanh nghiệp',
    items: [
      {
        id: 'tax-center',
        title: 'Trung tâm thuế',
        icon: IconAccountTax,
        badge: {
          text: 'Mới',
          variant: 'accent',
        },
      },
      {
        id: 'staff-management',
        title: 'Quản lý tài khoản nhân viên',
        icon: IconAccountStaff,
      },
      {
        id: 'receive-settings',
        title: 'Cài đặt nhận tiền',
        icon: IconAccountReceiveMoney,
        hasRedDot: true,
      },
    ],
  },
  {
    id: 'other',
    title: 'Khác',
    items: [
      {
        id: 'notifications',
        title: 'Quản lý thông báo',
        icon: IconAccountNotification,
      },
    ],
  },
  {
    id: 'help-center',
    title: 'Trung tâm trợ giúp',
    items: [
      {
        id: 'faq',
        title: 'Câu hỏi thường gặp',
        icon: IconAccountFaq,
        to: '/chat?topic=golden_hour',
      },
      {
        id: 'quick-support',
        title: 'Gửi yêu cầu hỗ trợ nhanh',
        icon: IconAccountLifebuoy,
        to: '/chat?topic=golden_hour',
      },
      {
        id: 'support-history',
        title: 'Lịch sử yêu cầu hỗ trợ',
        icon: IconAccountHistory,
      },
    ],
  },
];
