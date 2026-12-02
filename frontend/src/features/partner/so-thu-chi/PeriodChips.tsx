import { cn } from '@/lib/utils';
import { LEDGER_PERIOD_OPTIONS, type LedgerPeriod } from './data';

export interface PeriodChipsProps {
  selectedPeriod: LedgerPeriod;
  onSelectPeriod: (period: LedgerPeriod) => void;
  customLabel?: string;
  className?: string;
}

/**
 * Hàng chip khoảng thời gian: "Hôm nay", "Tuần", "Tháng", "Tùy chỉnh".
 * Chip thường: nền trắng viền xám chữ xám.
 * Chip chọn: nền hồng nhạt, viền hồng, chữ hồng.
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
        'w-full min-w-0 flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5 pr-3 select-none',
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
              'shrink-0 py-1 px-3 rounded-full text-label text-center whitespace-nowrap transition-colors motion-reduce:transition-none cursor-pointer select-none leading-normal',
              isSelected
                ? 'bg-brand-soft border border-brand text-brand font-semibold'
                : 'bg-surface border border-border text-text-muted font-medium hover:bg-surface/80'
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
