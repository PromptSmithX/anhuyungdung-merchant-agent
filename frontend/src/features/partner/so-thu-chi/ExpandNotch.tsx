import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/format';
import { MOCK_REVENUE_BREAKDOWN, type RevenueBreakdown } from './data';

export interface ExpandNotchProps {
  isExpanded: boolean;
  onToggle: () => void;
  breakdown?: RevenueBreakdown;
  className?: string;
}

/**
 * Tab thang "Mở rộng ⌄" chữ xám, nằm trên dải nền xám.
 * Bấm -> hiện mock (thu/chi/số GD = 0) + đổi thành "Thu gọn ⌃".
 */
export function ExpandNotch({
  isExpanded,
  onToggle,
  breakdown = MOCK_REVENUE_BREAKDOWN,
  className,
}: ExpandNotchProps) {
  return (
    <div className={cn('w-full flex flex-col items-center select-none', className)}>
      {/* Vùng mở rộng hiển thị mock số liệu */}
      {isExpanded && (
        <div className="w-full bg-surface px-6 py-3 border-t border-border/40 grid grid-cols-3 gap-2 text-center animate-in fade-in duration-200">
          <div className="flex flex-col items-center">
            <span className="text-caption text-text-muted">Tổng thu</span>
            <span className="text-body font-bold text-success tabular">
              {formatCurrency(breakdown.income)}
            </span>
          </div>
          <div className="flex flex-col items-center border-x border-border/40">
            <span className="text-caption text-text-muted">Tổng chi</span>
            <span className="text-body font-bold text-text tabular">
              {formatCurrency(breakdown.expense)}
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-caption text-text-muted">Số GD</span>
            <span className="text-body font-bold text-text tabular">
              {formatNumber(breakdown.transactionCount)}
            </span>
          </div>
        </div>
      )}

      {/* Tab thang "Mở rộng ⌄" / "Thu gọn ⌃" */}
      <div className="relative w-full flex justify-center -mb-4.5 z-10">
        <button
          type="button"
          onClick={onToggle}
          className="bg-surface text-text-muted hover:text-text px-6 py-1.5 rounded-b-2xl shadow-xs flex items-center justify-center gap-1.5 text-body font-medium transition-all active:scale-95 cursor-pointer"
        >
          <span>{isExpanded ? 'Thu gọn' : 'Mở rộng'}</span>
          <span className="text-caption text-text-subtle font-bold" aria-hidden="true">
            {isExpanded ? '⌃' : '⌄'}
          </span>
        </button>
      </div>
    </div>
  );
}

export default ExpandNotch;
