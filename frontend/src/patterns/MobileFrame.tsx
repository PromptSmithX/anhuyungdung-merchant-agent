import React from 'react';
import { cn } from '@/lib/utils';

export interface MobileFrameProps {
  children: React.ReactNode;
  className?: string;
}

/**
 * MobileFrame: Frame giả lập màn hình điện thoại trên desktop
 * Giới hạn max-width 430px, căn giữa, nền ngoài xám
 */
export function MobileFrame({ children, className }: MobileFrameProps) {
  return (
    <div className="min-h-screen w-full bg-slate-200 flex justify-center items-stretch py-0 md:py-6">
      <main
        className={cn(
          'w-full max-w-mobile min-h-screen md:h-mobile-screen',
          'bg-bg text-text shadow-sheet md:rounded-lg overflow-y-auto flex flex-col relative',
          className
        )}
      >
        {children}
      </main>
    </div>
  );
}
