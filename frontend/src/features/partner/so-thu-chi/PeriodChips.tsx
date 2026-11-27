import { cn } from '@/lib/utils';
import { LEDGER_PERIOD_OPTIONS, type LedgerPeriod } from './data';

export interface PeriodChipsProps {
  selectedPeriod: LedgerPeriod;
  onSelectPeriod: (period: LedgerPeriod) => void;
  className?: string;
}

/**
 * Hàng chip khoảng thời gian trên nền trắng: "Hôm nay", "Tuần này", "Tháng này", "Tùy chỉnh".
 * Chip thường: nền xám nhạt bo full chữ đen.
 * Chip chọn: nền hồng rất nhạt, viền hồng 2px, chữ hồng.
 */
export function PeriodChips({
  selectedPeriod,
  onSelectPeriod,
  className,
}: PeriodChipsProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface px-4 pt-2 pb-2.5 flex items-center justify-between gap-2 select-none',
        className
      )}
      role="tablist"
      aria-label="Khoảng thời gian"
    >
      {LEDGER_PERIOD_OPTIONS.map((option) => {
        const isSelected = selectedPeriod === option.id;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectPeriod(option.id)}
            className={cn(
              'flex-1 py-1.5 px-2 rounded-full text-title text-center whitespace-nowrap transition-all cursor-pointer select-none leading-normal',
              isSelected
                ? 'bg-brand-soft border-2 border-brand-border text-brand font-normal shadow-xs'
                : 'bg-bg text-text font-normal border-2 border-transparent hover:bg-border/60 active:scale-95'
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

export default PeriodChips;
