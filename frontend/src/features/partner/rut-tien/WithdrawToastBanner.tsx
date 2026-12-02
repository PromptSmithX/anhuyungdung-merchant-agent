import { CheckCircle2, X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface WithdrawToastBannerProps {
  message: string;
  onClose: () => void;
  className?: string;
}

/**
 * Thông báo trạng thái Nạp/Rút có nút đóng (✕).
 */
export function WithdrawToastBanner({
  message,
  onClose,
  className,
}: WithdrawToastBannerProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'rounded-md bg-success/10 border border-success/30 px-3 py-2.5 flex items-center justify-between gap-2 text-text select-none',
        className
      )}
    >
      <div className="flex items-center gap-2 min-w-0">
        <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
        <span className="text-caption font-semibold text-text leading-snug">{message}</span>
      </div>
      <button
        type="button"
        onClick={onClose}
        aria-label="Đóng thông báo"
        className="w-6 h-6 rounded-full flex items-center justify-center text-text-muted hover:text-text cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" aria-hidden="true" />
      </button>
    </div>
  );
}

export default WithdrawToastBanner;
