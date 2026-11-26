import React from 'react';
import { cn } from '@/lib/utils';

export interface ConfirmSheetProps {
  open: boolean;
  title: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  onClose: () => void;
  className?: string;
}

/**
 * ConfirmSheet: sheet xác nhận trượt từ đáy, định vị `absolute` TRONG khung màn hình
 * (cha phải là `relative`) nên không lệch khi MobileFrame hiển thị trên desktop.
 */
export function ConfirmSheet({ open, title, children, footer, onClose, className }: ConfirmSheetProps) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex flex-col justify-end">
      <button
        type="button"
        aria-label="Đóng"
        onClick={onClose}
        className="absolute inset-0 bg-black/45 cursor-default"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : undefined}
        className={cn(
          'relative bg-surface rounded-t-lg shadow-sheet pb-safe flex flex-col animate-in slide-in-from-bottom duration-200',
          className
        )}
      >
        <div className="w-full flex justify-center pt-3 pb-1" aria-hidden="true">
          <span className="w-10 h-1.5 rounded-full bg-border" />
        </div>
        <div className="px-4 py-2 text-subheading font-bold text-text">{title}</div>
        <div className="px-4 pb-3">{children}</div>
        {footer && <div className="px-4 pb-4">{footer}</div>}
      </div>
    </div>
  );
}

export default ConfirmSheet;
