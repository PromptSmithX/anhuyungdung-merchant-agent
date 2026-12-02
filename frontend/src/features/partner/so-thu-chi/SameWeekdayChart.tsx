import { cn } from '@/lib/utils';
import { formatNumber } from '@/lib/format';
import type { SameWeekday } from '@/contracts';
import { Skeleton, EmptyState, ErrorState } from '@/ui';
import { formatDdMm } from './dateRange';
import { HorizontalBarScrollArea } from './HorizontalBarScrollArea';

export interface SameWeekdayChartProps {
  data: SameWeekday | null;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  visibleColumns?: number;
  scrollTriggerKey?: string;
  loading?: boolean;
  error?: string | boolean | null;
  onRetry?: () => void;
  refetching?: boolean;
  className?: string;
}

const MAX_BARS = 9;
const BAR_SCALE_PCT = 78;

function formatMillions(paymentValue: number, decimals = 2): string {
  return formatNumber(paymentValue / 1_000_000, decimals);
}

/**
 * Biểu đồ cột so sánh cùng thứ trong tuần (tối đa 9 điểm) kèm đường trung vị.
 */
export function SameWeekdayChart({
  data,
  selectedDate,
  onSelectDate,
  visibleColumns,
  scrollTriggerKey,
  loading = false,
  error = null,
  onRetry,
  refetching = false,
  className,
}: SameWeekdayChartProps) {
  if (loading) {
    return (
      <section
        aria-label="So sánh cùng thứ"
        aria-busy="true"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3',
          className
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <Skeleton width={140} height={20} className="motion-reduce:animate-none" />
          <Skeleton width={72} height={24} variant="circular" className="motion-reduce:animate-none" />
        </div>
        <Skeleton width="85%" height={14} className="motion-reduce:animate-none" />
        <div className="grid grid-cols-9 gap-1.5 items-end h-36 pt-4 border-b border-border pb-1">
          {[45, 58, 52, 66, 48, 72, 60, 64, 78].map((h, idx) => (
            <div key={idx} className="h-full flex flex-col justify-end items-center gap-1">
              <Skeleton
                width="100%"
                style={{ height: `${h}%` }}
                className="rounded-t-xs motion-reduce:animate-none"
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-9 gap-1.5">
          {Array.from({ length: 9 }).map((_, idx) => (
            <Skeleton key={idx} width="100%" height={12} className="motion-reduce:animate-none" />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section
        aria-label="So sánh cùng thứ"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60',
          className
        )}
      >
        <ErrorState
          title="Không tải được biểu đồ cùng thứ"
          message={typeof error === 'string' ? error : undefined}
          onRetry={onRetry}
          className="min-h-40 p-3"
        />
      </section>
    );
  }

  if (!data || data.points.length === 0) {
    return (
      <section
        aria-label="So sánh cùng thứ"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-2',
          className
        )}
      >
        <h2 className="text-title font-bold text-text">So sánh cùng thứ</h2>
        <EmptyState
          title="Chưa có dữ liệu cùng thứ"
          description="Biểu đồ sẽ hiển thị khi có đủ dữ liệu thanh toán cho các ngày cùng thứ."
          className="min-h-36 p-3"
        />
      </section>
    );
  }

  const points = data.points.slice(-MAX_BARS);
  const isDense = points.length >= 8;
  const maxValue = Math.max(
    ...points.map((p) => p.paymentValue),
    data.baselineMedian ?? 0,
    1
  );

  const medianPct =
    data.baselineMedian !== null && data.baselineMedian !== undefined
      ? Math.max(0, Math.min(BAR_SCALE_PCT, (data.baselineMedian / maxValue) * BAR_SCALE_PCT))
      : null;

  const isScrollable = typeof visibleColumns === 'number' && visibleColumns > 0;
  const colWidthPct = isScrollable ? `${100 / visibleColumns}%` : undefined;

  return (
    <section
      aria-label="So sánh cùng thứ"
      aria-busy={refetching || undefined}
      className={cn(
        'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3',
        refetching && 'opacity-75 transition-opacity motion-reduce:transition-none',
        className
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-title font-bold text-text">So sánh cùng thứ</h2>
        <span className="inline-flex items-center px-3 py-1 rounded-full bg-link/10 text-link text-caption font-semibold shrink-0">
          {data.weekdayLabel}
        </span>
      </div>

      <p className="text-caption text-text-muted">
        {isScrollable
          ? `${Math.min(visibleColumns, points.length)} ngày ${data.weekdayLabel} gần nhất · Giá trị thanh toán (triệu đồng) · Kéo biểu đồ xem tuần trước`
          : `${points.length} ngày ${data.weekdayLabel} gần nhất · Giá trị thanh toán ghi nhận (triệu đồng)`}
      </p>

      {isScrollable ? (
        <div className="relative pt-2">
          {medianPct !== null && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-0 right-0 h-36 z-0"
            >
              <div
                className="absolute left-0 right-0 border-t border-dashed border-text-muted/60"
                style={{ bottom: `${medianPct}%` }}
              />
            </div>
          )}

          <HorizontalBarScrollArea scrollTriggerKey={scrollTriggerKey}>
            {points.map((point) => {
              const isSelected = point.date === selectedDate;
              const ddMm = formatDdMm(point.date);
              const millionsLabel = formatMillions(point.paymentValue, 1);
              const barPct =
                point.paymentValue <= 0
                  ? 0
                  : Math.max(4, (point.paymentValue / maxValue) * BAR_SCALE_PCT);

              return (
                <button
                  key={point.date}
                  type="button"
                  onClick={() => onSelectDate(point.date)}
                  aria-pressed={isSelected}
                  aria-label={`${ddMm}: ${millionsLabel} triệu đồng`}
                  style={{ width: colWidthPct }}
                  className="flex-none flex flex-col items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-xs cursor-pointer group"
                >
                  <div className="w-full h-36 px-1 pb-1.5 border-b border-border flex flex-col items-center justify-end gap-1">
                    <span
                      aria-hidden="true"
                      className={cn(
                        'text-caption tabular leading-none whitespace-nowrap',
                        isSelected ? 'text-brand font-bold' : 'text-text-muted font-medium'
                      )}
                    >
                      {millionsLabel}
                    </span>
                    <div
                      className={cn(
                        'w-full rounded-t-xs transition-colors motion-reduce:transition-none',
                        isSelected
                          ? 'bg-brand ring-2 ring-brand-soft'
                          : 'bg-link/40 group-hover:bg-link/60'
                      )}
                      style={{ height: `${barPct}%` }}
                    />
                  </div>
                  <span
                    className={cn(
                      'pt-1.5 text-pill leading-tight tabular whitespace-nowrap',
                      isSelected ? 'text-brand font-semibold' : 'text-text-muted font-normal'
                    )}
                  >
                    {ddMm}
                  </span>
                </button>
              );
            })}
          </HorizontalBarScrollArea>

          {data.baselineMedian !== null && data.baselineMedian !== undefined && (
            <div className="flex items-center gap-1.5 pt-2 text-caption text-text-muted tabular">
              <span
                aria-hidden="true"
                className="w-4 border-t border-dashed border-text-muted/60 shrink-0"
              />
              <span>Trung vị {formatMillions(data.baselineMedian, 1)} triệu</span>
            </div>
          )}
        </div>
      ) : (
        <div className="relative pt-2 @container">
          {/* Vùng biểu đồ cột + đường trung vị */}
          <div className="relative h-36 border-b border-border pb-1">
            {medianPct !== null && (
              <div
                aria-hidden="true"
                className="absolute left-0 right-0 border-t border-dashed border-text-muted/60 pointer-events-none z-20"
                style={{ bottom: `${medianPct}%` }}
              />
            )}

            <div className="grid grid-flow-col auto-cols-fr gap-1 items-end h-full relative z-10">
              {points.map((point) => {
                const isSelected = point.date === selectedDate;
                const ddMm = formatDdMm(point.date);
                const millionsLabel = formatMillions(point.paymentValue, 2);
                const compactMillionsLabel = isDense
                  ? formatMillions(point.paymentValue, 1)
                  : millionsLabel;
                const barPct =
                  point.paymentValue <= 0
                    ? 0
                    : Math.max(4, (point.paymentValue / maxValue) * BAR_SCALE_PCT);

                return (
                  <button
                    key={point.date}
                    type="button"
                    onClick={() => onSelectDate(point.date)}
                    aria-pressed={isSelected}
                    aria-label={`${ddMm}: ${millionsLabel} triệu đồng`}
                    className="group flex flex-col items-center justify-end h-full min-w-0 gap-1 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand rounded-xs"
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        'text-micro tabular leading-none whitespace-nowrap tracking-tighter',
                        isSelected ? 'text-brand font-bold' : 'text-text-muted font-medium'
                      )}
                    >
                      {isDense ? (
                        <>
                          <span className="inline @xs:hidden">{compactMillionsLabel}</span>
                          <span className="hidden @xs:inline">{millionsLabel}</span>
                        </>
                      ) : (
                        millionsLabel
                      )}
                    </span>
                    <div
                      className={cn(
                        'w-full rounded-t-xs transition-colors motion-reduce:transition-none',
                        isSelected
                          ? 'bg-brand ring-2 ring-brand-soft'
                          : 'bg-link/40 group-hover:bg-link/60'
                      )}
                      style={{ height: `${barPct}%` }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Trục hoành ngày dd/MM */}
          <div className="grid grid-flow-col auto-cols-fr gap-1 text-center pt-1.5 text-micro tracking-tight text-text-muted tabular">
            {points.map((point) => {
              const isSelected = point.date === selectedDate;
              return (
                <span
                  key={point.date}
                  className={cn(
                    'truncate',
                    isSelected && 'font-semibold text-brand'
                  )}
                >
                  {formatDdMm(point.date)}
                </span>
              );
            })}
          </div>

          {/* Chú giải đường trung vị */}
          {data.baselineMedian !== null && data.baselineMedian !== undefined && (
            <div className="flex items-center gap-1.5 pt-2 text-caption text-text-muted tabular">
              <span
                aria-hidden="true"
                className="w-4 border-t border-dashed border-text-muted/60 shrink-0"
              />
              <span>Trung vị {formatMillions(data.baselineMedian)} triệu</span>
            </div>
          )}
        </div>
      )}

      {data.excludedDates.length > 0 && (
        <p className="text-caption text-text-muted">
          Đã loại {data.excludedDates.length} ngày thiếu dữ liệu:{' '}
          {data.excludedDates.map((item) => formatDdMm(item.date)).join(', ')}
        </p>
      )}
    </section>
  );
}

export default SameWeekdayChart;
