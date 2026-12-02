import type { UiCard } from '@/contracts';
import { formatCompactCurrency, formatCurrency, formatNumber, formatPercent } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Badge } from '@/ui/Badge';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';
import { formatShortLocalDate } from '../constants';

export type SameWeekdayUiCard = Extract<UiCard, { kind: 'same_weekday' }>;

export interface SameWeekdayCardProps {
  card?: SameWeekdayUiCard | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg shadow-card border border-border text-text';

export function SameWeekdayCard({
  card,
  loading = false,
  error = null,
  onRetry,
  className,
}: SameWeekdayCardProps) {
  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <div className="flex items-center justify-between">
          <Skeleton variant="text" width={150} height={16} />
          <Skeleton width={70} height={20} className="rounded-full" />
        </div>
        <Skeleton height={132} className="rounded-md" />
        <Skeleton variant="text" width={180} height={14} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState title="Không tải được biểu đồ cùng thứ" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (!card || card.data.points.length === 0) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có dữ liệu cùng thứ"
          description="Chưa đủ dữ liệu các tuần trước để so sánh."
        />
      </div>
    );
  }

  const { data } = card;
  const median = data.baselineMedian;
  const values = data.points.map((p) => p.paymentValue);
  const maxVal = Math.max(0, median ?? 0, ...values);
  const medianBottomPct =
    median !== null && maxVal > 0 ? Math.min(Math.max((median / maxVal) * 100, 2), 98) : null;
  const targetPoint = data.points.find((p) => p.role === 'target') ?? data.points[data.points.length - 1];

  return (
    <article
      aria-label={card.title}
      className={cn(SHELL, 'p-3.5 flex flex-col gap-3', className)}
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-caption font-semibold text-text-muted">{card.title}</span>
        <div className="flex items-center gap-1.5">
          {data.relativeDifference !== null && (
            <Badge
              variant={
                data.relativeDifference > 0
                  ? 'success'
                  : data.relativeDifference < 0
                  ? 'danger'
                  : 'neutral'
              }
            >
              {formatPercent(data.relativeDifference * 100, true)} vs trung vị
            </Badge>
          )}
          {data.isAnomaly && (
            <Badge variant={data.direction === 'down' ? 'danger' : 'brand'}>
              {data.direction === 'down' ? 'Giảm bất thường' : 'Tăng bất thường'}
            </Badge>
          )}
        </div>
      </div>

      {/* Bars + Median dashed line */}
      <div className="flex flex-col gap-1.5">
        <div className="relative h-32 border-b border-border pb-1 flex items-end gap-1.5 pt-5">
          {median !== null && medianBottomPct !== null && (
            <div
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-partner-dashed z-10 flex justify-end"
              style={{ bottom: `${medianBottomPct}%` }}
            >
              <span className="-translate-y-full mb-0.5 px-1.5 py-0.5 rounded-full bg-brand-soft text-brand text-micro font-semibold tabular-nums">
                Trung vị · {formatCompactCurrency(median)}
              </span>
            </div>
          )}

          {data.points.map((pt) => {
            const heightPct =
              maxVal > 0 ? Math.max((pt.paymentValue / maxVal) * 100, pt.paymentValue > 0 ? 6 : 0) : 0;
            const isTarget = pt.role === 'target';
            const shortDate = formatShortLocalDate(pt.date) ?? pt.date;

            return (
              <div
                key={pt.date}
                className="flex-1 h-full flex flex-col items-center justify-end min-w-0"
                title={`${shortDate}: ${formatCurrency(pt.paymentValue)}`}
              >
                <div
                  className={cn(
                    'w-full rounded-t-sm',
                    isTarget ? 'bg-brand' : 'bg-info/60'
                  )}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
            );
          })}
        </div>

        <div className="flex gap-1.5 text-center text-micro tabular-nums">
          {data.points.map((pt) => {
            const isTarget = pt.role === 'target';
            const shortDate = formatShortLocalDate(pt.date) ?? pt.date;
            return (
              <span
                key={pt.date}
                className={cn(
                  'flex-1 truncate',
                  isTarget ? 'text-brand font-semibold' : 'text-text-muted'
                )}
              >
                {shortDate}
              </span>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-caption text-text-muted pt-1 border-t border-border/60 tabular-nums">
        <span>
          {data.weekdayLabel} {formatShortLocalDate(targetPoint.date)}:{' '}
          <strong className="text-text font-semibold">{formatCurrency(targetPoint.paymentValue)}</strong>
        </span>
        <span>{formatNumber(targetPoint.transactionCount)} giao dịch</span>
      </div>

      {data.excludedDates.length > 0 && (
        <p className="text-caption text-text-muted">
          Loại trừ khỏi đối chiếu:{' '}
          {data.excludedDates
            .map((ex) => `${formatShortLocalDate(ex.date) ?? ex.date} (${ex.reason})`)
            .join(', ')}
        </p>
      )}
    </article>
  );
}
