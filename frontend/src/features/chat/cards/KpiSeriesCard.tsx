import { useState } from 'react';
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
  const needsScroll = card.bars.length > 8;
  const selectedBar = selectedKey ? card.bars.find((b) => b.key === selectedKey) : null;

  return (
    <article
      aria-label={card.title}
      className={cn(SHELL, 'p-3.5 flex flex-col gap-2.5', className)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption font-semibold text-text-muted truncate">{card.title}</span>
        {selectedBar && selectedBar.value !== null && (
          <span className="text-caption font-semibold text-brand tabular-nums shrink-0">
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

        {/* Scrollable inner bars + labels if > 8 bars */}
        <div className={cn('flex-1 min-w-0', needsScroll && 'overflow-x-auto scrollbar-none')}>
          <div
            className={cn(
              'flex flex-col gap-1.5',
              needsScroll ? 'min-w-max' : 'w-full'
            )}
          >
            <div
              className={cn(
                'h-36 border-b border-border pb-1 items-end gap-1.5',
                needsScroll ? 'flex' : 'grid grid-flow-col auto-cols-fr'
              )}
            >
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

                return (
                  <button
                    key={bar.key}
                    type="button"
                    onClick={() => setSelectedKey((prev) => (prev === bar.key ? null : bar.key))}
                    aria-label={`${bar.label}: ${
                      bar.value !== null ? formatFullValue(bar.value, card.metric) : 'Không có dữ liệu'
                    }`}
                    className={cn(
                      'flex flex-col items-center justify-end h-full cursor-pointer group focus-visible:outline-none',
                      needsScroll ? 'w-11 shrink-0' : 'w-full'
                    )}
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
                );
              })}
            </div>

            <div
              className={cn(
                'gap-1 text-center text-pill tabular-nums',
                needsScroll ? 'flex' : 'grid grid-flow-col auto-cols-fr'
              )}
            >
              {card.bars.map((bar) => {
                const labelColor =
                  bar.highlight === 'top'
                    ? 'text-partner-teal font-semibold'
                    : bar.highlight === 'bottom'
                    ? 'text-brand font-semibold'
                    : 'text-text-muted';
                return (
                  <span
                    key={bar.key}
                    className={cn(
                      'leading-tight whitespace-nowrap',
                      labelColor,
                      needsScroll ? 'w-11 shrink-0' : 'w-full'
                    )}
                  >
                    {bar.label}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {card.truncated && (
        <p className="text-caption text-text-muted">
          … Một số mốc đã được gộp hoặc rút gọn để hiển thị vừa màn hình.
        </p>
      )}
    </article>
  );
}
