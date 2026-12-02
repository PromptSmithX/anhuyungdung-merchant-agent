import { useEffect, useRef, useState } from 'react';
import type { UiCard } from '@/contracts';
import { formatCompactCurrency, formatCurrency, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';

export type KpiSeriesUiCard = Extract<UiCard, { kind: 'kpi_series' }>;

export interface KpiSeriesCardProps {
  card?: KpiSeriesUiCard | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg shadow-card border border-border text-text';

/** Round a raw step up to 1, 2, 2.5 or 5 × 10^k so axis ticks read cleanly. */
function niceStep(raw: number): number {
  if (raw <= 0) return 0;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const unit = [1, 2, 2.5, 5, 10].find((m) => m * pow >= raw) ?? 10;
  return unit * pow;
}

function formatTickValue(value: number, metric: KpiSeriesUiCard['metric']): string {
  if (metric === 'payment_value') {
    if (value === 0) return '0';
    return formatCompactCurrency(value, 'k');
  }
  return formatNumber(value);
}

function formatFullValue(value: number, metric: KpiSeriesUiCard['metric']): string {
  return metric === 'payment_value' ? formatCurrency(value) : `${formatNumber(value)} GD`;
}

export function KpiSeriesCard({
  card,
  loading = false,
  error = null,
  onRetry,
  className,
}: KpiSeriesCardProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const focusBarRef = useRef<HTMLButtonElement>(null);
  const bars = card?.bars;
  const focusBar = bars?.find((bar) => bar.highlight === 'top') ??
    bars?.find((bar) => bar.highlight != null) ??
    bars?.reduce<KpiSeriesUiCard['bars'][number] | null>(
      (peak, bar) => (bar.value ?? -Infinity) > (peak?.value ?? -Infinity) ? bar : peak,
      null
    );

  useEffect(() => {
    const scroller = scrollRef.current;
    const target = focusBarRef.current;
    if (!scroller || !target) return;

    const revealPeak = () => {
      const overflowing = scroller.scrollWidth > scroller.clientWidth;
      setIsOverflowing(overflowing);
      if (overflowing) {
        scroller.scrollLeft += target.getBoundingClientRect().left -
          scroller.getBoundingClientRect().left - (scroller.clientWidth - target.offsetWidth) / 2;
      }
    };
    revealPeak();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(revealPeak) : null;
    observer?.observe(scroller);
    return () => observer?.disconnect();
  }, [bars, loading, error]);

  if (loading) {
    return (
      <div className={cn(SHELL, 'p-4 flex flex-col gap-3', className)} aria-busy="true">
        <Skeleton variant="text" width={160} height={16} />
        <Skeleton height={144} className="rounded-md" />
        <Skeleton variant="text" height={14} />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState title="Không tải được biểu đồ" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (!card || card.bars.length === 0) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState title="Chưa có dữ liệu chuỗi" description="Không có mốc thời gian nào được ghi nhận." />
      </div>
    );
  }

  const numericValues = card.bars
    .map((b) => b.value)
    .filter((v): v is number => v !== null && !Number.isNaN(v));
  const dataMax = numericValues.length > 0 ? Math.max(...numericValues) : 0;
  const step = niceStep(dataMax / 4);
  // Axis top is a clean multiple of the step; bars scale to it so ticks and bars agree.
  const maxVal = step > 0 ? step * 4 : dataMax;
  const ticks = [maxVal, step * 3, step * 2, step, 0];
  const selectedBar = selectedKey ? card.bars.find((b) => b.key === selectedKey) : null;

  return (
    <article
      aria-label={card.title}
      className={cn(SHELL, 'min-w-0 p-3.5 flex flex-col gap-2.5', className)}
    >
      <div className="flex flex-col gap-1">
        <span className="text-caption font-semibold text-text-muted truncate">{card.title}</span>
        {selectedBar && selectedBar.value !== null && (
          <span role="status" className="text-caption font-semibold text-brand tabular-nums break-words">
            {selectedBar.label}: {formatFullValue(selectedBar.value, card.metric)}
          </span>
        )}
      </div>

      <div className="flex gap-2 items-stretch">
        {/* Y-axis ticks */}
        <div
          className="flex flex-col justify-between h-36 text-right text-caption text-text-muted tabular-nums pr-1 shrink-0 pb-1"
          aria-hidden="true"
        >
          {ticks.map((tick, idx) => (
            <span key={idx} className="leading-none">
              {formatTickValue(tick, card.metric)}
            </span>
          ))}
        </div>

        <div
          ref={scrollRef}
          role="region"
          aria-label={`Biểu đồ ${card.title}`}
          tabIndex={0}
          className="flex-1 min-w-0 overflow-x-auto"
        >
          <div className="flex gap-1.5 w-max min-w-full">
            {card.bars.map((bar) => {
              const hasValue = bar.value !== null && !Number.isNaN(bar.value);
              const heightPct =
                hasValue && maxVal > 0 && bar.value !== null
                  ? Math.max((bar.value / maxVal) * 100, bar.value > 0 ? 6 : 0)
                  : 0;
              const barColor =
                bar.highlight === 'top'
                  ? 'bg-partner-teal'
                  : bar.highlight === 'bottom'
                  ? 'bg-brand'
                  : 'bg-info/60';
              const isSelected = selectedKey === bar.key;
              const hourStart = Number(bar.key);
              const axisLabel = card.groupBy === 'hour' && bar.key.trim() !== '' &&
                Number.isInteger(hourStart) && hourStart >= 0 && hourStart <= 23
                ? `${formatNumber(hourStart)}h`
                : bar.label;

              return (
                <div key={bar.key} className="flex-1 shrink-0 min-w-11 flex flex-col gap-1.5">
                  <button
                    ref={bar.key === focusBar?.key ? focusBarRef : undefined}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedKey((prev) => (prev === bar.key ? null : bar.key))}
                    aria-label={`${bar.label}: ${
                      bar.value !== null ? formatFullValue(bar.value, card.metric) : 'Không có dữ liệu'
                    }`}
                    className="flex flex-col items-center justify-end h-36 w-full border-b border-border pb-1 cursor-pointer focus-visible:ring-2 focus-visible:ring-brand focus-visible:outline-none"
                  >
                    {bar.value === null ? (
                      <div className="w-full h-1.5 rounded-xs border border-dashed border-border" />
                    ) : (
                      <div
                        className={cn(
                          'w-full rounded-t-sm transition-opacity',
                          barColor,
                          isSelected && 'ring-2 ring-text/30'
                        )}
                        style={{ height: `${heightPct}%` }}
                      />
                    )}
                  </button>
                  <span
                    className={cn(
                      'leading-tight whitespace-nowrap px-1 text-center text-pill tabular-nums',
                      bar.highlight === 'top' ? 'text-partner-teal font-semibold' :
                        bar.highlight === 'bottom' ? 'text-brand font-semibold' : 'text-text-muted'
                    )}
                  >
                    {axisLabel}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {isOverflowing && (
        <p className="text-caption text-text-muted">Vuốt ngang để xem các mốc thời gian.</p>
      )}

      {card.truncated && (
        <p className="text-caption text-text-muted">
          … Một số mốc đã được gộp hoặc rút gọn để hiển thị vừa màn hình.
        </p>
      )}
    </article>
  );
}
