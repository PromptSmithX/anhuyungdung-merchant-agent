import type { ReactNode, RefObject } from 'react';
import { MobileFrame } from '@/patterns/MobileFrame';
import { TabBar, type TabBarItem } from '@/patterns/TabBar';
import { IconTabSubHome, IconTabSubHistory, IconTabSubCrown } from '@/ui/icons';

export const RECEIVE_TAB_ITEMS: TabBarItem[] = [
  { id: 'home', label: 'Trang chủ', to: '/nhan-tien/home', icon: <IconTabSubHome size={26} /> },
  { id: 'history', label: 'Lịch sử nhận tiền', to: '/nhan-tien/lich-su', icon: <IconTabSubHistory size={26} /> },
  { id: 'vip', label: 'VIP Club', to: '/nhan-tien/vip', icon: <IconTabSubCrown size={26} /> },
];

export interface ReceiveMoneyLayoutProps {
  activePath: string;
  scrollRef?: RefObject<HTMLDivElement | null>;
  /** Class cho vùng cuộn (nền, flex...) */
  scrollClassName?: string;
  /** Lớp phủ tuyệt đối trong khung (sticker, toast, sheet) */
  overlay?: ReactNode;
  children: ReactNode;
}

/**
 * Khung chung 3 màn miniapp Nhận tiền: header nằm trong vùng cuộn (kéo xuống đè lên status bar),
 * TabBar sub-app 3 mục luôn nằm đáy khung. Không dùng `position: fixed`.
 */
export function ReceiveMoneyLayout({
  activePath,
  scrollRef,
  scrollClassName,
  overlay,
  children,
}: ReceiveMoneyLayoutProps) {
  return (
    <MobileFrame className="h-dvh" contentClassName="p-0 overflow-hidden -mt-11 z-0">
      <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={scrollRef}
          data-scroll="true"
          className={`flex-1 min-h-0 overflow-y-auto scrollbar-none bg-bg flex flex-col ${scrollClassName ?? ''}`}
        >
          {children}
        </div>
        {overlay}
      </div>
      <TabBar variant="sub-app" items={RECEIVE_TAB_ITEMS} activePath={activePath} className="shrink-0" />
    </MobileFrame>
  );
}

export default ReceiveMoneyLayout;
