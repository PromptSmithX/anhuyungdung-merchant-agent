import { Circle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { IconMomoLogo } from '@/ui/icons';
import { IconPouchRed } from '@/ui/icons/partner/OverviewIcons';
import type { WithdrawSourceId } from './data';

export interface WithdrawSourceCardProps {
  sourceId: WithdrawSourceId;
  label: string;
  balance: number;
  selected: boolean;
  onSelect: (sourceId: WithdrawSourceId) => void;
  className?: string;
}

/**
 * Thẻ chọn nguồn tiền (Ví MoMo / Túi Thần Tài) cho màn Nạp/Rút Đối tác.
 */
export function WithdrawSourceCard({
  sourceId,
  label,
  balance,
  selected,
  onSelect,
  className,
}: WithdrawSourceCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      data-source={sourceId}
      onClick={() => onSelect(sourceId)}
      className={cn(
        'w-full rounded-md p-3 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer select-none',
        selected
          ? 'border-2 border-brand bg-brand-soft'
          : 'border border-border bg-surface hover:border-brand-border/60',
        className
      )}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {sourceId === 'vi-momo' ? (
          <div className="w-9 h-9 rounded-full bg-brand flex items-center justify-center shrink-0">
            <IconMomoLogo size={24} variant="round" />
          </div>
        ) : (
          <div className="w-9 h-9 rounded-full bg-partner-peach-soft flex items-center justify-center shrink-0">
            <IconPouchRed size={20} />
          </div>
        )}
        <div className="flex flex-col min-w-0">
          <span className="text-body font-semibold text-text truncate">{label}</span>
          <span className="text-caption text-text-muted tabular truncate">
            {formatCurrency(balance)}
          </span>
        </div>
      </div>

      {selected ? (
        <span
          aria-hidden="true"
          data-testid={`source-check-${sourceId}`}
          className="w-5 h-5 rounded-full bg-brand text-brand-fg flex items-center justify-center shrink-0"
        >
          <svg viewBox="0 0 16 16" className="w-3.5 h-3.5" fill="none">
            <path
              d="M3.5 8.2L6.5 11.2L12.5 4.8"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      ) : (
        <Circle
          aria-hidden="true"
          data-testid={`source-uncheck-${sourceId}`}
          className="w-5 h-5 text-border shrink-0"
        />
      )}
    </button>
  );
}

export default WithdrawSourceCard;
