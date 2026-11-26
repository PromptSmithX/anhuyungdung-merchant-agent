import { SectionCard, SectionHeader } from '@/patterns';
import { Chip, Skeleton, EmptyState } from '@/ui';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { ToolOutput } from '@/contracts';
import { formatHourRanges } from './hourRanges';

export interface PeakHoursHeatmapProps {
  data: ToolOutput<'get_kpis'>;
  compact?: boolean;
  className?: string;
}

const DAY_LABELS = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
const HOUR_TICKS = [0, 6, 12, 18, 23];

const LEVEL_CLASSES = ['bg-border/50', 'bg-brand/15', 'bg-brand/30', 'bg-brand/50', 'bg-brand/75', 'bg-brand'];

function levelClass(value: number, max: number): string {
  if (value <= 0 || max <= 0) return LEVEL_CLASSES[0];
  const idx = Math.min(
    LEVEL_CLASSES.length - 1,
    Math.max(1, Math.ceil((value / max) * (LEVEL_CLASSES.length - 1)))
  );
  return LEVEL_CLASSES[idx];
}

export function PeakHoursHeatmap({ data, compact = false, className }: PeakHoursHeatmapProps) {
  const rows = data.heatmap;
  const max = Math.max(0, ...rows.flat());
  const peaks = formatHourRanges(data.peakHours);
  const lows = formatHourRanges(data.lowHours);

  return (
    <SectionCard className={className} aria-label="Giờ cao điểm">
      <SectionHeader
        title="Giờ cao điểm"
        subtitle="Mật độ đơn theo thứ và giờ trong tuần"
        showChevron={false}
      />

      {!compact && (
        <div className="mt-3" role="img" aria-label="Biểu đồ nhiệt đơn hàng theo thứ và giờ">
          {rows.map((row, d) => (
            <div key={d} className="flex items-center gap-1 mb-0.5">
              <span className="w-6 shrink-0 text-xs text-text-muted">{DAY_LABELS[d] ?? ''}</span>
              <div className="flex-1 grid grid-cols-24 gap-0.5">
                {row.map((v, h) => (
                  <div
                    key={h}
                    className={cn('h-5 rounded-xs', levelClass(v, max))}
                    title={`${DAY_LABELS[d]} ${formatNumber(h)}h: ${formatNumber(v)}`}
                  />
                ))}
              </div>
            </div>
          ))}
          <div className="flex items-center gap-1 mt-1">
            <span className="w-6 shrink-0" />
            <div className="flex-1 relative h-4">
              {HOUR_TICKS.map((h) => (
                <span
                  key={h}
                  className="absolute text-xs text-text-muted tabular-nums -translate-x-1/2"
                  style={{ left: `${((h + 0.5) / 24) * 100}%` }}
                >
                  {formatNumber(h)}h
                </span>
              ))}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-end gap-1.5 text-xs text-text-muted">
            <span>Ít</span>
            {LEVEL_CLASSES.map((c) => (
              <span key={c} className={cn('w-4 h-3 rounded-xs', c)} />
            ))}
            <span>Nhiều</span>
          </div>
        </div>
      )}

      <dl className="mt-4 flex flex-col gap-2">
        <div className="flex items-start gap-2">
          <dt className="w-20 shrink-0 pt-1.5 text-caption text-text-muted">Cao điểm</dt>
          <dd className="flex flex-wrap gap-1.5">
            {peaks.map((r) => (
              <Chip key={r} variant="brand">
                {r}
              </Chip>
            ))}
          </dd>
        </div>
        <div className="flex items-start gap-2">
          <dt className="w-20 shrink-0 pt-1.5 text-caption text-text-muted">Vắng khách</dt>
          <dd className="flex flex-wrap gap-1.5">
            {lows.map((r) => (
              <Chip key={r} variant="neutral">
                {r}
              </Chip>
            ))}
          </dd>
        </div>
      </dl>
    </SectionCard>
  );
}

export function PeakHoursHeatmapSkeleton() {
  return (
    <SectionCard aria-busy="true" aria-label="Đang tải giờ cao điểm">
      <Skeleton variant="text" width="40%" height={22} />
      <div className="mt-4 flex flex-col gap-1">
        {DAY_LABELS.map((d) => (
          <Skeleton key={d} height={20} />
        ))}
      </div>
      <Skeleton variant="text" width="70%" className="mt-4" />
    </SectionCard>
  );
}

export function PeakHoursHeatmapEmpty() {
  return (
    <SectionCard>
      <EmptyState
        title="Chưa đủ dữ liệu giờ cao điểm"
        description="Cần ít nhất một tuần bán hàng để vẽ biểu đồ nhiệt."
      />
    </SectionCard>
  );
}
