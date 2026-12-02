import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { FrameContainerContext } from './frameContext';

export interface MobileFrameProps {
  children: React.ReactNode;
  className?: string;
  /** Style inline cho khung (vd nền gradient đỉnh theo biến CSS token). */
  style?: React.CSSProperties;
  contentClassName?: string;
  /** Thanh đáy (TabBar / StickyBottomAction / Composer) nằm trong khung, dưới vùng cuộn. */
  bottomBar?: React.ReactNode;
  /** Lớp phủ trong khung (toast…), định vị absolute theo khung. */
  overlay?: React.ReactNode;
  showStatusBar?: boolean;
}

/**
 * Giả lập Status Bar phong cách iOS (chiều cao 44pt = 44px)
 */
function SimulatedStatusBar({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        'w-full h-11 px-6 flex items-center justify-between text-caption font-semibold select-none z-30 shrink-0',
        className
      )}
      aria-hidden="true"
    >
      {/* Time */}
      <span className="tabular font-bold tracking-tight">9:41</span>

      {/* Dynamic notch or pill simulation */}
      <div className="w-24 h-5 bg-black/85 rounded-full mx-auto hidden sm:block" />

      {/* Status icons (cellular, wifi, battery) */}
      <div className="flex items-center gap-1.5">
        {/* Cellular */}
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 16 16">
          <rect x="1" y="11" width="2" height="4" rx="0.5" />
          <rect x="5" y="8" width="2" height="7" rx="0.5" />
          <rect x="9" y="5" width="2" height="10" rx="0.5" />
          <rect x="13" y="2" width="2" height="13" rx="0.5" />
        </svg>

        {/* WiFi */}
        <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 16 16">
          <path d="M8 12.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm-4.24-2.83a6 6 0 0 1 8.48 0 .75.75 0 0 1-1.06 1.06 4.5 4.5 0 0 0-6.36 0 .75.75 0 0 1-1.06-1.06zm-2.83-2.83a10 10 0 0 1 14.14 0 .75.75 0 1 1-1.06 1.06 8.5 8.5 0 0 0-12.02 0 .75.75 0 1 1-1.06-1.06z" />
        </svg>

        {/* Battery */}
        <div className="w-5 h-2.5 rounded-xs border border-current p-0.5 flex items-center">
          <div className="w-full h-full bg-current rounded-xs" />
        </div>
      </div>
    </header>
  );
}

/**
 * MobileFrame: Frame giả lập màn hình điện thoại trên desktop
 * Giới hạn max-width 430px, căn giữa, nền ngoài xám.
 * Hỗ trợ safe-area (status bar 44pt trên desktop; env(safe-area-inset-*) trên mobile).
 */
export function MobileFrame({
  children,
  className,
  style,
  contentClassName,
  bottomBar,
  overlay,
  showStatusBar = true,
}: MobileFrameProps) {
  const [frameEl, setFrameEl] = useState<HTMLElement | null>(null);
  return (
    <div className="min-h-screen w-full bg-neutral-200 flex justify-center items-center py-0 md:py-6">
      <main
        ref={setFrameEl}
        className={cn(
          'w-full max-w-mobile h-dvh md:h-mobile-screen',
          'bg-bg text-text shadow-sheet md:rounded-lg overflow-hidden flex flex-col relative',
          className
        )}
        style={style}
      >
        {showStatusBar && (
          <SimulatedStatusBar className="text-text bg-transparent" />
        )}

        <div
          className={cn(
            'flex-1 min-h-0 flex flex-col overflow-y-auto scrollbar-none relative w-full pt-safe',
            contentClassName
          )}
        >
          <FrameContainerContext.Provider value={frameEl}>{children}</FrameContainerContext.Provider>
        </div>

        {bottomBar && <div className="shrink-0 relative z-40 w-full">{bottomBar}</div>}

        {overlay && (
          <div className="absolute inset-x-0 top-12 z-50 pointer-events-none flex justify-center">
            {overlay}
          </div>
        )}
      </main>
    </div>
  );
}
