import { useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import { formatCurrency, formatNumber } from '@/lib/format';
import type { Heatmap } from '@/contracts';
import { Button, Skeleton, EmptyState, ErrorState } from '@/ui';
import { addLocalDays, formatDdMm } from './dateRange';

export type HeatmapCell = Heatmap['cells'][number];

export interface HeatmapCellKey {
  isoWeekday: number;
  hourStart: number;
}

export interface WeekdayHourHeatmapProps {
  data: Heatmap | null;
  selectedCell?: HeatmapCellKey | null;
  onSelectCell?: (cell: HeatmapCell) => void;
  onAsk?: () => void;
  loading?: boolean;
  error?: string | boolean | null;
  onRetry?: () => void;
  className?: string;
}

function formatCellDetail(cell: HeatmapCell, rowLabel: string, colLabel: string): string {
  const prefix = `${rowLabel} · ${colLabel}`;
  switch (cell.state) {
    case 'observed': {
      const avgPay = formatCurrency(cell.avgPaymentValuePerObservedDay ?? 0);
      const avgTx = formatNumber(cell.avgTransactionCountPerObservedDay ?? 0, 1);
      return `${prefix}: trung bình ${avgPay}/ngày (${avgTx} GD/ngày) · ${cell.observedDays} ngày có dữ liệu`;
    }
    case 'zero':
      return `${prefix}: 0đ (0 giao dịch)`;
    case 'no_coverage':
      return `${prefix}: Thiếu dữ liệu`;
    case 'closed':
      return `${prefix}: Ngoài giờ mở cửa`;
  }
}

/**
 * Bản đồ nhiệt doanh thu theo Thứ × khung giờ (hỗ trợ observed, zero, no_coverage, closed).
 */
export function WeekdayHourHeatmap({
  data,
  selectedCell,
  onSelectCell,
  onAsk,
  loading = false,
  error = null,
  onRetry,
  className,
}: WeekdayHourHeatmapProps) {
  const [internalSelected, setInternalSelected] = useState<HeatmapCellKey | null>(null);
  const activeSelection = selectedCell !== undefined ? selectedCell : internalSelected;

  const cellMap = useMemo(() => {
    const map = new Map<string, HeatmapCell>();
    if (!data) return map;
    for (const cell of data.cells) {
      map.set(`${cell.isoWeekday}:${cell.hourStart}`, cell);
    }
    return map;
  }, [data]);

  if (loading) {
    return (
      <section
        aria-label="Thứ × giờ"
        aria-busy="true"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3',
          className
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <Skeleton width={100} height={20} className="motion-reduce:animate-none" />
          <Skeleton width={96} height={16} className="motion-reduce:animate-none" />
        </div>
        <div className="flex flex-col gap-1.5">
          {Array.from({ length: 7 }).map((_, rIdx) => (
            <div key={rIdx} className="grid grid-cols-6 gap-1 items-center">
              <Skeleton width={24} height={14} className="motion-reduce:animate-none" />
              {Array.from({ length: 5 }).map((__, cIdx) => (
                <Skeleton key={cIdx} height={24} className="rounded-xs motion-reduce:animate-none" />
              ))}
            </div>
          ))}
        </div>
        <Skeleton width="100%" height={30} className="motion-reduce:animate-none" />
        <Skeleton width="100%" height={40} variant="circular" className="motion-reduce:animate-none" />
      </section>
    );
  }

  if (error) {
    return (
      <section
        aria-label="Thứ × giờ"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60',
          className
        )}
      >
        <ErrorState
          title="Không tải được bản đồ nhiệt"
          message={typeof error === 'string' ? error : undefined}
          onRetry={onRetry}
          className="min-h-40 p-3"
        />
      </section>
    );
  }

  if (!data || data.rows.length === 0 || data.columns.length === 0 || data.cells.length === 0) {
    return (
      <section
        aria-label="Thứ × giờ"
        className={cn(
          'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-2',
          className
        )}
      >
        <h2 className="text-title font-bold text-text">Thứ × giờ</h2>
        <EmptyState
          title="Chưa có dữ liệu khung giờ"
          description="Không có dữ liệu khung giờ cho khoảng thời gian này."
          className="min-h-36 p-3"
        />
      </section>
    );
  }

  const endInclusive = addLocalDays(data.window.endLocalDateExclusive, -1);
  const windowCaption = `${formatDdMm(data.window.startLocalDate)} – ${formatDdMm(
    endInclusive < data.window.startLocalDate ? data.window.startLocalDate : endInclusive
  )}`;

  const rowLabelByWeekday = new Map(data.rows.map((r) => [r.isoWeekday, r.label]));
  const colLabelByHour = new Map(data.columns.map((c) => [c.hourStart, c.label]));

  const selectedCellData = activeSelection
    ? cellMap.get(`${activeSelection.isoWeekday}:${activeSelection.hourStart}`) ?? null
    : null;

  let detailLine: string;
  if (selectedCellData) {
    const rLabel = rowLabelByWeekday.get(selectedCellData.isoWeekday) ?? '';
    const cLabel = colLabelByHour.get(selectedCellData.hourStart) ?? '';
    detailLine = formatCellDetail(selectedCellData, rLabel, cLabel);
  } else if (data.peak) {
    const peakRow = rowLabelByWeekday.get(data.peak.isoWeekday) ?? '';
    const peakCol = colLabelByHour.get(data.peak.hourStart) ?? '';
    detailLine = `Chạm vào một ô để xem chi tiết khung giờ · Cao nhất: ${peakRow} · ${peakCol}`;
  } else {
    detailLine = 'Chạm vào một ô để xem chi tiết khung giờ';
  }

  const gridTemplateColumns = `24px repeat(${data.columns.length}, minmax(48px, 1fr))`;

  return (
    <section
      aria-label="Thứ × giờ"
      className={cn(
        'bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3',
        className
      )}
    >
      {/* Header + window caption */}
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-title font-bold text-text">Thứ × giờ</h2>
        <span className="px-2.5 py-0.5 rounded-full bg-bg border border-border text-caption font-medium text-text-muted tabular shrink-0">
          {windowCaption}
        </span>
      </div>

      {/* Heatmap grid: cuộn ngang nội bộ nếu cần ở màn 360px */}
      <div className="overflow-x-auto scrollbar-none -mx-1 px-1">
        <div className="min-w-fit flex flex-col gap-1">
          {/* Tiêu đề cột */}
          <div className="grid gap-1 items-center" style={{ gridTemplateColumns }}>
            <span aria-hidden="true" />
            {data.columns.map((col) => (
              <span
                key={col.hourStart}
                className="text-micro sm:text-caption text-text-muted text-center tabular whitespace-nowrap"
              >
                {col.label}
              </span>
            ))}
          </div>

          {/* Các hàng Thứ (T2..CN) */}
          {data.rows.map((row) => (
            <div
              key={row.isoWeekday}
              className="grid gap-1 items-center"
              style={{ gridTemplateColumns }}
            >
              <span className="text-caption font-semibold text-text-muted">{row.label}</span>
              {data.columns.map((col) => {
                const cell: HeatmapCell = cellMap.get(`${row.isoWeekday}:${col.hourStart}`) ?? {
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
                const isSelected =
                  activeSelection?.isoWeekday === cell.isoWeekday &&
                  activeSelection?.hourStart === cell.hourStart;

                const labelText = formatCellDetail(cell, row.label, col.label);

                const observedOpacity =
                  cell.state === 'observed'
                    ? isPeak || cell.intensity === 1
                      ? 1
                      : 0.15 + Math.max(0, Math.min(1, cell.intensity ?? 0)) * 0.7
                    : 0;

                const handleClick = () => {
                  if (cell.state === 'closed') return;
                  if (selectedCell === undefined) {
                    setInternalSelected({
                      isoWeekday: cell.isoWeekday,
                      hourStart: cell.hourStart,
                    });
                  }
                  onSelectCell?.(cell);
                };

                return (
                  <button
                    key={`${row.isoWeekday}-${col.hourStart}`}
                    type="button"
                    onClick={handleClick}
                    disabled={cell.state === 'closed'}
                    aria-pressed={cell.state === 'closed' ? undefined : isSelected}
                    aria-label={labelText}
                    className={cn(
                      'relative h-6 rounded-xs overflow-hidden transition-shadow motion-reduce:transition-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                      cell.state === 'observed' && 'bg-surface border border-link/20 cursor-pointer',
                      cell.state === 'zero' && 'bg-surface border border-border cursor-pointer',
                      cell.state === 'no_coverage' &&
                        'bg-border/60 border border-dashed border-text-muted/50 cursor-pointer',
                      cell.state === 'closed' &&
                        'bg-transparent border border-border/40 opacity-50 cursor-not-allowed',
                      isSelected && 'ring-2 ring-brand ring-offset-1'
                    )}
                  >
                    {cell.state === 'observed' && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 bg-link pointer-events-none"
                        style={{ opacity: observedOpacity }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      </div>

      {/* Dòng chi tiết ô được chọn hoặc cao nhất */}
      <p className="text-caption text-link bg-link/10 rounded-sm px-2.5 py-1.5 tabular">
        {detailLine}
      </p>

      {/* Chú giải */}
      <div className="flex items-center justify-between gap-2 flex-wrap text-caption text-text-muted">
        <div className="flex items-center gap-1.5">
          <span>Thấp</span>
          <span
            aria-hidden="true"
            className="w-12 h-2 rounded-full bg-gradient-to-r from-link/15 via-link/50 to-link inline-block"
          />
          <span>Cao</span>
        </div>

        <div className="flex items-center gap-3">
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
              className="w-3 h-3 rounded-xs bg-border/60 border border-dashed border-text-muted/50 inline-block"
            />
            <span>Thiếu dữ liệu</span>
          </span>
        </div>
      </div>

      {/* CTA Outline Button */}
      <Button
        type="button"
        variant="outline-brand"
        shape="pill"
        onClick={onAsk}
        className="w-full"
      >
        Hỏi Moni về biểu đồ này
      </Button>
    </section>
  );
}

export default WeekdayHourHeatmap;
