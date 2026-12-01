import { cn } from '@/lib/utils';
import { LEDGER_PERIOD_OPTIONS, type LedgerPeriod } from './data';

export interface PeriodChipsProps {
  selectedPeriod: LedgerPeriod;
  onSelectPeriod: (period: LedgerPeriod) => void;
  customLabel?: string;
  className?: string;
}

/**
 * Hàng chip khoảng thời gian trên nền trắng: "Hôm nay", "Tuần này", "Tháng này", "Tùy chỉnh".
 * Chip thường: nền trắng/xám nhạt bo full chữ xám.
 * Chip chọn: nền hồng rất nhạt, viền hồng, chữ hồng (Stitch style).
 */
export function PeriodChips({
  selectedPeriod,
  onSelectPeriod,
  customLabel,
  className,
}: PeriodChipsProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface px-3 pt-2 pb-2.5 flex items-center gap-1.5 overflow-x-auto scrollbar-none select-none',
        className
      )}
      role="tablist"
      aria-label="Khoảng thời gian"
    >
      {LEDGER_PERIOD_OPTIONS.map((option) => {
        const isSelected = selectedPeriod === option.id;
        const displayLabel =
          option.id === 'custom' && customLabel ? customLabel : option.label;
        return (
          <button
            key={option.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onSelectPeriod(option.id)}
            className={cn(
              'flex-1 min-w-fit py-1.5 px-2.5 rounded-full text-caption text-center whitespace-nowrap transition-colors motion-reduce:transition-none cursor-pointer select-none leading-normal',
              isSelected
                ? 'bg-brand-soft border border-brand text-brand font-semibold shadow-xs'
                : 'bg-surface border border-border text-text-muted font-medium hover:bg-bg'
            )}
          >
            {displayLabel}
          </button>
        );
      })}
    </div>
  );
}

export default PeriodChips;
