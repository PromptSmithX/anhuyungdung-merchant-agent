import { useMemo, useState } from 'react';
import type { Heatmap, UiCard } from '@/contracts';
import { formatCurrency, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';

export type HeatmapUiCard = Extract<UiCard, { kind: 'heatmap' }>;
type HeatmapCell = Heatmap['cells'][number];

export interface HeatmapCardProps {
  card?: HeatmapUiCard | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
}

const SHELL = 'w-full bg-surface rounded-lg shadow-card border border-border text-text';

const FULL_WEEKDAY_LABELS: Record<number, string> = {
  1: 'Thứ Hai',
  2: 'Thứ Ba',
  3: 'Thứ Tư',
  4: 'Thứ Năm',
  5: 'Thứ Sáu',
  6: 'Thứ Bảy',
  7: 'Chủ Nhật',
};

const NO_COVERAGE_HATCH_STYLE = {
  backgroundImage:
    'repeating-linear-gradient(-45deg, transparent, transparent 3px, var(--t-border) 3px, var(--t-border) 6px)',
} as const;

function intensityRampClass(intensity: number | null): string {
  if (intensity === null || intensity <= 0.15) return 'bg-link/20';
  if (intensity <= 0.3) return 'bg-link/35';
  if (intensity <= 0.45) return 'bg-link/50';
  if (intensity <= 0.65) return 'bg-link/65';
  if (intensity <= 0.85) return 'bg-link/80';
  return 'bg-link';
}

function formatCellValue(cell: HeatmapCell, rowLabel: string, colLabel: string): string {
  const prefix = `${rowLabel} · ${colLabel}`;
  switch (cell.state) {
    case 'observed': {
      const value =
        cell.avgPaymentValuePerObservedDay !== null
          ? formatCurrency(cell.avgPaymentValuePerObservedDay)
          : formatCurrency(cell.paymentValue);
      const txText =
        cell.avgTransactionCountPerObservedDay !== null
          ? `${formatNumber(cell.avgTransactionCountPerObservedDay, 1)} GD/ngày`
          : `${formatNumber(cell.transactionCount)} GD`;
      return `${prefix}: ${value}/ngày (${txText})`;
    }
    case 'zero':
      return `${prefix}: 0 GD (0đ)`;
    case 'no_coverage':
      return `${prefix}: Thiếu dữ liệu`;
    case 'closed':
      return `${prefix}: Ngoài giờ mở cửa`;
  }
}

export function HeatmapCard({
  card,
  loading = false,
  error = null,
  onRetry,
  className,
}: HeatmapCardProps) {
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  const cellMap = useMemo(() => {
    const map = new Map<string, HeatmapCell>();
    if (!card) return map;
    for (const cell of card.data.cells) {
      map.set(`${cell.isoWeekday}:${cell.hourStart}`, cell);
    }
    return map;
  }, [card]);

  if (loading) {
    return (
      <div className={cn(SHELL, 'p-3.5 flex flex-col gap-3', className)} aria-busy="true">
        <Skeleton variant="text" width={140} height={16} />
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 7 }).map((_, idx) => (
            <div key={idx} className="grid grid-cols-6 gap-1 items-center">
              <Skeleton width={20} height={14} />
              {Array.from({ length: 5 }).map((__, colIdx) => (
                <Skeleton key={colIdx} height={24} className="rounded-xs" />
              ))}
            </div>
          ))}
        </div>
        <Skeleton height={44} className="rounded-md" />
      </div>
    );
  }

  if (error) {
    return (
      <div className={cn(SHELL, className)}>
        <ErrorState title="Không tải được heatmap" message={error} onRetry={onRetry} />
      </div>
    );
  }

  if (
    !card ||
    card.data.rows.length === 0 ||
    card.data.columns.length === 0 ||
    card.data.cells.length === 0
  ) {
    return (
      <div className={cn(SHELL, className)}>
        <EmptyState
          title="Chưa có dữ liệu heatmap"
          description="Chưa ghi nhận dữ liệu theo khung giờ trong khoảng thời gian này."
        />
      </div>
    );
  }

  const { data } = card;
  const rowLabelByWeekday = new Map(data.rows.map((r) => [r.isoWeekday, r.label]));
  const colLabelByHour = new Map(data.columns.map((c) => [c.hourStart, c.label]));

  const selectedCell = selectedKey ? cellMap.get(selectedKey) ?? null : null;
  const selectedText = selectedCell
    ? formatCellValue(
        selectedCell,
        rowLabelByWeekday.get(selectedCell.isoWeekday) ?? '',
        colLabelByHour.get(selectedCell.hourStart) ?? ''
      )
    : null;

  const peakWeekdayLabel = data.peak
    ? FULL_WEEKDAY_LABELS[data.peak.isoWeekday] ??
      rowLabelByWeekday.get(data.peak.isoWeekday) ??
      ''
    : null;
  const peakSlotLabel = data.peak ? colLabelByHour.get(data.peak.hourStart) ?? '' : null;

  // Find a low-activity slot to highlight for follow-up exploration
  const slotTotals = data.columns.map((col) => {
    const colCells = data.cells.filter(
      (c) => c.hourStart === col.hourStart && c.state === 'observed'
    );
    const avg =
      colCells.length > 0
        ? colCells.reduce((sum, c) => sum + (c.intensity ?? 0), 0) / colCells.length
        : Number.POSITIVE_INFINITY;
    return { label: col.label, avg, count: colCells.length };
  });
  const lowestSlot = slotTotals
    .filter((s) => s.count > 0)
    .sort((a, b) => a.avg - b.avg)[0]?.label;

  const gridTemplateColumns = `26px repeat(${data.columns.length}, minmax(44px, 1fr))`;

  return (
    <article
      aria-label={card.title}
      className={cn(SHELL, 'p-3.5 flex flex-col gap-3', className)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-caption font-semibold text-text-muted truncate">{card.title}</span>
      </div>

      {/* Heatmap matrix: T2..CN x hour columns */}
      <div className="overflow-x-auto scrollbar-none -mx-1 px-1">
        <div className="min-w-fit flex flex-col gap-1">
          <div className="grid gap-1 items-center" style={{ gridTemplateColumns }}>
            <span aria-hidden="true" />
            {data.columns.map((col) => (
              <span
                key={col.hourStart}
                className="text-pill text-text-muted text-center tabular-nums whitespace-nowrap"
              >
                {col.label}
              </span>
            ))}
          </div>

          {data.rows.map((row) => (
            <div
              key={row.isoWeekday}
              className="grid gap-1 items-center"
              style={{ gridTemplateColumns }}
            >
              <span className="text-caption font-semibold text-text">{row.label}</span>
              {data.columns.map((col) => {
                const cellKey = `${row.isoWeekday}:${col.hourStart}`;
                const cell: HeatmapCell = cellMap.get(cellKey) ?? {
                  isoWeekday: row.isoWeekday,
                  hourStart: col.hourStart,
                  hourEndExclusive: col.hourEndExclusive,
                  state: 'no_coverage',
                  paymentValue: 0,
                  transactionCount: 0,
                  observedDays: 0,
                  avgPaymentValuePerObservedDay: null,
                  avgTransactionCountPerObservedDay: null,
                  intensity: null,
                };

                const isPeak =
                  data.peak?.isoWeekday === cell.isoWeekday &&
                  data.peak?.hourStart === cell.hourStart;
                const isSelected = selectedKey === cellKey;
                const ariaLabel = formatCellValue(cell, row.label, col.label);

                return (
                  <button
                    key={cellKey}
                    type="button"
                    disabled={cell.state === 'closed'}
                    onClick={() => setSelectedKey((prev) => (prev === cellKey ? null : cellKey))}
                    aria-pressed={cell.state === 'closed' ? undefined : isSelected}
                    aria-label={ariaLabel}
                    title={
                      cell.state === 'no_coverage'
                        ? 'Thiếu dữ liệu'
                        : cell.state === 'zero'
                          ? '0 GD'
                          : ariaLabel
                    }
                    style={cell.state === 'no_coverage' ? NO_COVERAGE_HATCH_STYLE : undefined}
                    className={cn(
                      'h-6 rounded-xs transition-shadow motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                      cell.state === 'observed' && [intensityRampClass(cell.intensity), 'cursor-pointer'],
                      cell.state === 'zero' && 'bg-surface border border-border cursor-pointer',
                      cell.state === 'no_coverage' &&
                        'bg-bg border border-dashed border-text-subtle/50 cursor-pointer',
                      cell.state === 'closed' &&
                        'bg-transparent border border-border/40 opacity-50 cursor-not-allowed',
                      isPeak && !isSelected && 'ring-2 ring-brand',
                      isSelected && 'ring-2 ring-text'
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Selected cell detail */}
      {selectedText && (
        <p
          role="status"
          className="text-caption text-link bg-link/10 rounded-sm px-2.5 py-1.5 tabular-nums font-medium"
        >
          {selectedText}
        </p>
      )}

      {/* Legend */}
      <div className="flex items-center justify-between gap-2 flex-wrap text-pill text-text-muted">
        <div className="flex items-center gap-1.5">
          <span>Thấp</span>
          <span
            aria-hidden="true"
            className="w-10 h-2 rounded-full bg-gradient-to-r from-link/20 via-link/60 to-link inline-block"
          />
          <span>Cao</span>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-xs bg-surface border border-border inline-block"
            />
            <span>0 GD</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <span
              aria-hidden="true"
              style={NO_COVERAGE_HATCH_STYLE}
              className="w-3 h-3 rounded-xs bg-bg border border-dashed border-text-subtle/50 inline-block"
            />
            <span>Thiếu dữ liệu</span>
          </span>
        </div>
      </div>

      {/* Peak & Lowlight summary */}
      {(peakWeekdayLabel || lowestSlot) && (
        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border">
          {peakWeekdayLabel && peakSlotLabel && (
            <div className="rounded-md bg-brand-soft/60 p-2.5 flex flex-col gap-0.5">
              <span className="text-pill text-text-muted">Khung giờ nổi bật nhất</span>
              <span className="text-label font-bold text-brand tabular-nums">
                {peakWeekdayLabel} · {peakSlotLabel}
              </span>
            </div>
          )}
          {lowestSlot && (
            <div className="rounded-md bg-bg p-2.5 border border-border flex flex-col gap-0.5">
              <span className="text-pill text-text-muted">Khung giờ nên tìm hiểu thêm</span>
              <span className="text-label font-bold text-text tabular-nums">{lowestSlot}</span>
            </div>
          )}
        </div>
      )}
    </article>
  );
}
