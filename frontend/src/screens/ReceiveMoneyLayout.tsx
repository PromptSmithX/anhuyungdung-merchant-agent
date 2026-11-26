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
  /** Lớp phủ tuyệt đối trong vùng nội dung (sticker, sheet nhập tiền) */
  overlay?: ReactNode;
  /** Host toast của useFrameToast (slot overlay của MobileFrame) */
  frameOverlay?: ReactNode;
  children: ReactNode;
}

/**
 * Khung chung 3 màn miniapp Nhận tiền: header nằm trong vùng cuộn (kéo lên đè dưới status bar),
 * TabBar sub-app 3 mục nằm ở slot `bottomBar` của MobileFrame. Không dùng `position: fixed`.
 */
export function ReceiveMoneyLayout({
  activePath,
  scrollRef,
  overlay,
  frameOverlay,
  children,
}: ReceiveMoneyLayoutProps) {
  return (
    <MobileFrame
      contentClassName="p-0 overflow-hidden -mt-11 z-0"
      overlay={frameOverlay}
      bottomBar={<TabBar variant="sub-app" items={RECEIVE_TAB_ITEMS} activePath={activePath} />}
    >
      <div className="relative flex-1 min-h-0 flex flex-col">
        <div
          ref={scrollRef}
          data-scroll="true"
          className="flex-1 min-h-0 overflow-y-auto scrollbar-none bg-bg flex flex-col"
        >
          {children}
        </div>
        {overlay}
      </div>
    </MobileFrame>
  );
}

export default ReceiveMoneyLayout;
