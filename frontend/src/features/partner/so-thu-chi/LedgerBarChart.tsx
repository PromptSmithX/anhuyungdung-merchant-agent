import { cn } from '@/lib/utils';
import { formatNumber } from '@/lib/format';
import { Skeleton, EmptyState, ErrorState } from '@/ui';
import { HorizontalBarScrollArea } from './HorizontalBarScrollArea';

export interface LedgerChartBarItem {
  key: string;
  axisLabel: string;
  ariaLabel: string;
  paymentValue: number;
  partial?: boolean;
}

export interface LedgerBarChartProps {
  title: string;
  badgeLabel: string;
  badgeTone?: 'brand' | 'link';
  subtitle: string;
  bars: LedgerChartBarItem[];
  visibleColumns: number;
  minColumnWidth?: number;
  selectedKey: string | null;
  onSelectKey: (key: string) => void;
  scrollTriggerKey?: string;
  loading?: boolean;
  refetching?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyDescription?: string;
  className?: string;
}

const BAR_SCALE_PCT = 84;

function formatMillionsOneDecimal(paymentValue: number): string {
  return formatNumber(paymentValue / 1_000_000, 1, 1);
}

/**
 * Biểu đồ cột cuộn ngang dùng chung cho các chế độ:
 * - 7 ngày gần đây (hiển thị 7/14 cột)
 * - So sánh tuần (hiển thị 4 cột/khung)
 * - So sánh tháng (hiển thị 6 cột/khung)
 */
export function LedgerBarChart({
  title,
  badgeLabel,
  badgeTone = 'brand',
  subtitle,
  bars,
  visibleColumns,
  minColumnWidth = 48,
  selectedKey,
  onSelectKey,
  scrollTriggerKey,
  loading = false,
  refetching = false,
  error = null,
  onRetry,
  emptyTitle = 'Chưa có dữ liệu so sánh',
  emptyDescription = 'Biểu đồ sẽ hiển thị khi có đủ dữ liệu thanh toán trong kỳ này.',
  className,
}: LedgerBarChartProps) {
  if (loading) {
    return (
      <div aria-label={title} aria-busy="true" className={cn('flex flex-col gap-3', className)}>
        <div className="flex items-center justify-between gap-2">
          <Skeleton width={160} height={20} className="motion-reduce:animate-none" />
          <Skeleton width={64} height={24} variant="circular" className="motion-reduce:animate-none" />
        </div>
        <Skeleton width="85%" height={14} className="motion-reduce:animate-none" />
        <div className="flex items-end gap-2 h-36 pt-4 border-b border-border pb-1">
          {[52, 64, 58, 72, 66, 78, 84].slice(0, visibleColumns).map((h, idx) => (
            <div key={idx} className="flex-1 h-full flex flex-col justify-end items-center">
              <Skeleton
                width="100%"
                style={{ height: `${h}%` }}
                className="rounded-t-xs motion-reduce:animate-none"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div aria-label={title} className={cn('flex flex-col gap-2', className)}>
        <ErrorState
          title="Không tải được biểu đồ"
          message={error}
          onRetry={onRetry}
          className="min-h-40 p-3"
        />
      </div>
    );
  }

  if (bars.length === 0) {
    return (
      <div aria-label={title} className={cn('flex flex-col gap-2', className)}>
        <h2 className="text-title font-bold text-text">{title}</h2>
        <EmptyState title={emptyTitle} description={emptyDescription} className="min-h-36 p-3" />
      </div>
    );
  }

  const maxValue = Math.max(...bars.map((b) => b.paymentValue), 1);
  const avgValue =
    bars.reduce((sum, b) => sum + b.paymentValue, 0) / Math.max(bars.length, 1);
  const avgPct = Math.max(16, Math.min(BAR_SCALE_PCT, (avgValue / maxValue) * BAR_SCALE_PCT));
  const colWidthPct = `${100 / Math.max(1, visibleColumns)}%`;

  return (
    <div
      aria-label={title}
      aria-busy={refetching || undefined}
      className={cn(
        'flex flex-col gap-2',
        refetching && 'opacity-75 transition-opacity motion-reduce:transition-none',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-title font-bold text-text">{title}</h2>
        <span
          className={cn(
            'inline-flex items-center px-3 py-1 rounded-full text-caption font-semibold shrink-0',
            badgeTone === 'link' ? 'bg-link/10 text-link' : 'bg-brand-soft text-brand'
          )}
        >
          {badgeLabel}
        </span>
      </div>

      <p className="text-caption text-text-muted">{subtitle}</p>

      <div className="relative pt-2">
        {/* Đường tham chiếu nét đứt */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 right-0 h-36 z-0"
        >
          <div
            className="absolute left-0 right-0 border-t border-dashed border-text-muted/40"
            style={{ bottom: `${avgPct}%` }}
          />
        </div>

        <HorizontalBarScrollArea scrollTriggerKey={scrollTriggerKey}>
          {bars.map((bar) => {
            const isSelected = bar.key === selectedKey;
            const millionsLabel = formatMillionsOneDecimal(bar.paymentValue);
            const barPct =
              bar.paymentValue <= 0
                ? 0
                : Math.max(4, (bar.paymentValue / maxValue) * BAR_SCALE_PCT);

            return (
              <button
                key={bar.key}
                type="button"
                onClick={() => onSelectKey(bar.key)}
                aria-pressed={isSelected}
                aria-label={bar.ariaLabel}
                data-partial={bar.partial ? 'true' : undefined}
                style={{ width: colWidthPct, minWidth: minColumnWidth }}
                className="flex-none flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-xs cursor-pointer group"
              >
                <div className="w-full h-36 px-1 pb-1.5 border-b border-border flex flex-col items-center justify-end gap-1">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'text-label tabular leading-none whitespace-nowrap',
                      isSelected ? 'text-brand font-bold' : 'text-text-muted font-medium'
                    )}
                  >
                    {millionsLabel}
                  </span>
                  <div
                    className={cn(
                      'w-full rounded-t-xs transition-colors motion-reduce:transition-none',
                      isSelected
                        ? bar.partial
                          ? 'bg-brand/80 ring-2 ring-brand-soft border border-dashed border-brand'
                          : 'bg-brand ring-2 ring-brand-soft'
                        : bar.partial
                          ? 'bg-link/20 border border-dashed border-link/60 group-hover:bg-link/30'
                          : 'bg-link/40 group-hover:bg-link/60'
                    )}
                    style={{ height: `${barPct}%` }}
                  />
                </div>
                <span
                  className={cn(
                    'pt-1.5 text-caption leading-tight tabular whitespace-nowrap',
                    isSelected ? 'text-brand font-semibold' : 'text-text-muted font-normal'
                  )}
                >
                  {bar.axisLabel}
                </span>
                {bar.partial && (
                  <span className="w-full px-1 text-center text-micro text-text-muted leading-tight whitespace-normal">
                    đang cập nhật
                  </span>
                )}
              </button>
            );
          })}
        </HorizontalBarScrollArea>
      </div>
    </div>
  );
}

export default LedgerBarChart;
