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
    <div className={cn('relative w-full flex flex-col items-center select-none', className)}>
      {/* Vùng mở rộng hiển thị mock số liệu */}
      {isExpanded && (
        <div className="w-full bg-surface px-6 py-3 border-t border-border/40 grid grid-cols-3 gap-2 text-center animate-in fade-in duration-200">
          <div className="flex flex-col items-center">
            <span className="text-caption text-text-muted">Tổng thu</span>
            <span className="text-title font-bold text-success tabular">
              {formatCurrency(breakdown.income)}
            </span>
          </div>
          <div className="flex flex-col items-center border-x border-border/40">
            <span className="text-caption text-text-muted">Tổng chi</span>
            <span className="text-title font-bold text-text tabular">
              {formatCurrency(breakdown.expense)}
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-caption text-text-muted">Số GD</span>
            <span className="text-title font-bold text-text tabular">
              {formatNumber(breakdown.transactionCount)}
            </span>
          </div>
        </div>
      )}

      {/* Tab thang "Mở rộng" / "Thu gọn": rộng ~150pt, cao ~32pt, cạnh vát, chữ ~15 xám kèm chevron SVG nét mảnh ~14 */}
      <div className="relative w-full flex justify-center -mb-8 z-10">
        <button
          type="button"
          onClick={onToggle}
          className="relative w-40 h-8 flex items-center justify-center gap-1.5 text-search font-medium text-text-muted hover:text-text transition-colors cursor-pointer select-none"
        >
          {/* Hình thang trắng bằng SVG với cạnh vát và góc bo dưới */}
          <svg
            width="160"
            height="32"
            viewBox="0 0 160 32"
            fill="none"
            className="absolute inset-0 pointer-events-none drop-shadow-xs"
            aria-hidden="true"
          >
            <path
              d="M0 0 H160 L142 25 C139 29.5 134 32 128 32 H32 C26 32 21 29.5 18 25 L0 0 Z"
              fill="var(--color-surface)"
            />
          </svg>

          <span className="relative z-10">{isExpanded ? 'Thu gọn' : 'Mở rộng'}</span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="relative z-10 text-text-muted shrink-0"
            aria-hidden="true"
          >
            {isExpanded ? (
              <path d="M18 15l-6-6-6 6" />
            ) : (
              <path d="M6 9l6 6 6-6" />
            )}
          </svg>
        </button>
      </div>
    </div>
  );
}

export default ExpandNotch;
