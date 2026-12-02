import { cn } from '@/lib/utils';
import { IconLedgerPlus, IconChevronRight } from '@/ui/icons/partner/LedgerAnalyticsIcons';

export interface OffMomoRecordRowProps {
  onClick?: () => void;
  className?: string;
}

/**
 * Dòng tiện ích ghi nhận khoản thu / chi ngoài MoMo ở cuối Sổ thu chi.
 */
export function OffMomoRecordRow({ onClick, className }: OffMomoRecordRowProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full bg-surface rounded-lg p-4 shadow-card border border-border/60 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-bg/40 active:opacity-80 transition-colors motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-md bg-brand-soft text-brand flex items-center justify-center shrink-0">
          <IconLedgerPlus size={20} />
        </div>
        <div className="flex flex-col min-w-0">
          <span className="text-body font-semibold text-text leading-snug">
            Ghi nhận khoản thu / chi ngoài MoMo
          </span>
          <span className="text-caption text-text-muted leading-snug">
            Quản lý dòng tiền cửa hàng tập trung
          </span>
        </div>
      </div>

      <IconChevronRight size={18} className="text-text-muted shrink-0" />
    </button>
  );
}

export default OffMomoRecordRow;
