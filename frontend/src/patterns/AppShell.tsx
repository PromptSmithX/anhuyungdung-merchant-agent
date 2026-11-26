import React, { useRef } from 'react';
import { cn } from '@/lib/utils';
import { MobileFrame } from './MobileFrame';
import { SimulatedDataBadge } from './SimulatedDataBadge';

export interface AppShellProps {
  header?: React.ReactNode;
  children: React.ReactNode;
  tabBar?: React.ReactNode;
  bottomAction?: React.ReactNode;
  showSimulatedBadge?: boolean;
  badgeLabel?: string;
  badgePosition?: 'top-right' | 'bottom-right';
  className?: string;
  contentClassName?: string;
  useMobileFrame?: boolean;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  onScroll?: React.UIEventHandler<HTMLDivElement>;
  style?: React.CSSProperties;
}

/**
 * AppShell: Khung cấu trúc hoàn chỉnh cho mọi màn hình của ứng dụng
 * - Ghép nối: Header + Vùng cuộn (scrollable content) + TabBar/BottomAction
 * - Gắn sẵn nhãn "Dữ liệu mô phỏng" (SimulatedDataBadge) ở góc
 * - Tương thích chuẩn MobileFrame trên desktop và native scroll trên di động
 */
export function AppShell({
  header,
  children,
  tabBar,
  bottomAction,
  showSimulatedBadge = true,
  badgeLabel = 'Dữ liệu mô phỏng',
  badgePosition = 'bottom-right',
  className,
  contentClassName,
  useMobileFrame = true,
  scrollRef,
  onScroll,
  style,
}: AppShellProps) {
  const internalScrollRef = useRef<HTMLDivElement>(null);
  const activeScrollRef = scrollRef || internalScrollRef;

  const shellContent = (
    <div
      style={style}
      className={cn(
        'relative w-full h-full flex flex-col bg-bg text-text overflow-hidden select-none',
        className
      )}
    >
      {/* 1. Header Slot */}
      {header && <div className="shrink-0 z-30">{header}</div>}

      {/* 2. Scrollable Content Area */}
      <div
        ref={activeScrollRef}
        onScroll={onScroll}
        className={cn(
          'flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col',
          contentClassName
        )}
      >
        {children}

        {/* Floating Simulated Data Badge (if bottom-right) */}
        {showSimulatedBadge && badgePosition === 'bottom-right' && (
          <div className="sticky bottom-2 right-2 self-end mr-3 mt-auto mb-2 pointer-events-none z-30">
            <SimulatedDataBadge label={badgeLabel} className="pointer-events-auto" />
          </div>
        )}
      </div>

      {/* Floating Simulated Data Badge (if top-right) */}
      {showSimulatedBadge && badgePosition === 'top-right' && (
        <div className="absolute top-14 right-3 z-40 pointer-events-none">
          <SimulatedDataBadge label={badgeLabel} className="pointer-events-auto" />
        </div>
      )}

      {/* 3. Bottom Action Slot (e.g. StickyBottomAction) */}
      {bottomAction && <div className="shrink-0 z-40">{bottomAction}</div>}

      {/* 4. TabBar Slot (e.g. TabBar main or sub-app) */}
      {tabBar && <div className="shrink-0 z-40">{tabBar}</div>}
    </div>
  );

  if (useMobileFrame) {
    return (
      <MobileFrame contentClassName="p-0 overflow-hidden">
        {shellContent}
      </MobileFrame>
    );
  }

  return shellContent;
}
