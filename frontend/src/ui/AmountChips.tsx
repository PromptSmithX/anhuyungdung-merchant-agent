import { cn } from '@/lib/utils';
import { formatNumber } from '@/lib/format';

export interface AmountChipsProps {
  amounts: number[];
  value?: number;
  onChange?: (amount: number) => void;
  disabled?: boolean;
  className?: string;
  chipClassName?: string;
  currencySuffix?: string;
}

export function AmountChips({
  amounts,
  value,
  onChange,
  disabled = false,
  className,
  chipClassName,
  currencySuffix = '',
}: AmountChipsProps) {
  return (
    <div className={cn('grid grid-cols-3 gap-2 w-full select-none', className)}>
      {amounts.map((amt) => {
        const isSelected = value === amt;
        const formatted = formatNumber(amt);
        const text = currencySuffix ? `${formatted} ${currencySuffix}` : formatted;

        return (
          <button
            key={amt}
            type="button"
            className={cn(
              'h-9 min-h-9 px-2 rounded-sm text-body font-semibold select-none transition-all flex items-center justify-center cursor-pointer border whitespace-nowrap truncate',
              isSelected
                ? 'bg-brand-soft border-brand text-brand shadow-xs'
                : 'bg-bg border-transparent text-text hover:bg-border/40 active:bg-border/60',
              disabled && 'opacity-50 cursor-not-allowed pointer-events-none',
              chipClassName
            )}
            onClick={() => !disabled && onChange?.(amt)}
            disabled={disabled}
            aria-pressed={isSelected}
          >
            {text}
          </button>
        );
      })}
    </div>
  );
}
