import type { ReactNode, RefObject } from 'react';
import { MobileFrame } from '@/patterns/MobileFrame';
import { TabBar, type TabBarItem } from '@/patterns/TabBar';
import {
  IconPartnerTabOverview,
  IconPartnerTabLedger,
  IconPartnerTabFinance,
  IconPartnerTabCommunity,
  IconPartnerTabAccount,
} from '@/ui/icons';

const PARTNER_TAB_ITEMS: TabBarItem[] = [
  {
    id: 'overview',
    label: 'Tổng quan',
    to: '/doi-tac/tong-quan',
    icon: <IconPartnerTabOverview size={26} />,
  },
  {
    id: 'ledger',
    label: 'Sổ thu chi',
    to: '/doi-tac/so-thu-chi',
    icon: <IconPartnerTabLedger size={26} />,
  },
  {
    id: 'finance',
    label: 'Tài chính',
    to: '/doi-tac/tai-chinh',
    icon: <IconPartnerTabFinance size={26} />,
    badge: 'Mới',
  },
  {
    id: 'community',
    label: 'Cộng đồng',
    to: '/doi-tac/cong-dong',
    icon: <IconPartnerTabCommunity size={26} />,
  },
  {
    id: 'account',
    label: 'Tài khoản',
    to: '/doi-tac/tai-khoan',
    icon: <IconPartnerTabAccount size={26} />,
  },
];

export interface PartnerLayoutProps {
  activePath: string;
  scrollRef?: RefObject<HTMLDivElement | null>;
  overlay?: ReactNode;
  frameOverlay?: ReactNode;
  children: ReactNode;
  header?: ReactNode;
}

/**
 * Khung giao diện dùng chung cho miniapp "Đối tác MoMo":
 * - Khung điện thoại MobileFrame với status bar đè lên trên.
 * - TabBar 5 mục ở slot đáy (bottomBar): Tổng quan, Sổ thu chi, Tài chính, Cộng đồng, Tài khoản.
 */
export function PartnerLayout({
  activePath,
  scrollRef,
  overlay,
  frameOverlay,
  children,
  header,
}: PartnerLayoutProps) {
  return (
    <MobileFrame
      contentClassName="p-0 overflow-hidden -mt-11 z-0"
      overlay={frameOverlay}
      bottomBar={
        <TabBar
          variant="sub-app"
          items={PARTNER_TAB_ITEMS}
          activePath={activePath}
        />
      }
    >
      <div className="relative flex-1 min-h-0 flex flex-col">
        {header}
        <div
          ref={scrollRef}
          data-scroll="true"
          className="relative isolate flex-1 min-h-0 overflow-y-auto scrollbar-none bg-bg flex flex-col"
        >
          {children}
        </div>
        {overlay}
      </div>
    </MobileFrame>
  );
}

export default PartnerLayout;
