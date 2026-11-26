import { SectionCard, SectionHeader } from '@/patterns';
import { Delta, Money, Skeleton, EmptyState } from '@/ui';
import { formatDate, formatNumber } from '@/lib/format';
import type { ToolOutput } from '@/contracts';
import { DetailLink } from './DetailLink';

export interface KpiGridProps {
  data: ToolOutput<'get_kpis'>;
  compact?: boolean;
  onNavigate?: (to: string) => void;
  className?: string;
}

function periodLabel(from: string, to: string): string {
  return from === to ? formatDate(from) : `${formatDate(from)} – ${formatDate(to)}`;
}

function Tile({ label, delta, children }: { label: string; delta: number; children: React.ReactNode }) {
  return (
    <div className="flex-1 min-w-0 rounded-md bg-bg px-3 py-3">
      <p className="text-caption text-text-muted">{label}</p>
      <div className="mt-1 text-title font-bold text-text tabular-nums truncate">{children}</div>
      <div className="mt-1">
        <Delta value={delta} includeSign className="text-caption" />
      </div>
    </div>
  );
}

export function KpiGrid({ data, compact = false, onNavigate, className }: KpiGridProps) {
  return (
    <SectionCard className={className} aria-label="Chỉ số kinh doanh">
      <SectionHeader
        title="Chỉ số kinh doanh"
        subtitle={periodLabel(data.period.from, data.period.to)}
        showChevron={false}
      />

      <div className="mt-3">
        <p className="text-caption text-text-muted">Doanh thu</p>
        <div className="mt-0.5 flex items-baseline gap-x-2 gap-y-0.5 flex-wrap">
          <Money value={data.revenue} size={compact ? 'heading' : 'display'} />
          <Delta value={data.vsPrevWeek.revenuePct} includeSign />
        </div>
        <p className="text-caption text-text-muted mt-0.5">so với tuần trước</p>
      </div>

      <div className="mt-3 flex gap-3">
        <Tile label="Số đơn" delta={data.vsPrevWeek.ordersPct}>
          {formatNumber(data.orders)} đơn
        </Tile>
        <Tile label="Giá trị đơn TB" delta={data.vsPrevWeek.aovPct}>
          <Money value={data.aov} size="title" className="font-bold" />
        </Tile>
      </div>

      {compact && (
        <div className="mt-1 flex justify-end">
          <DetailLink to="/insights" onNavigate={onNavigate}>
            Xem chi tiết
          </DetailLink>
        </div>
      )}
    </SectionCard>
  );
}

export function KpiGridSkeleton({ compact = false }: { compact?: boolean }) {
  return (
    <SectionCard aria-busy="true" aria-label="Đang tải chỉ số kinh doanh">
      <Skeleton variant="text" width="45%" height={22} />
      <Skeleton variant="text" width="25%" className="mt-3" />
      <Skeleton width="65%" height={compact ? 28 : 36} className="mt-2" />
      <div className="mt-4 flex gap-3">
        <Skeleton height={76} className="flex-1" />
        <Skeleton height={76} className="flex-1" />
      </div>
    </SectionCard>
  );
}

export function KpiGridEmpty() {
  return (
    <SectionCard>
      <EmptyState
        title="Chưa có số liệu kinh doanh"
        description="Khi có đơn hàng đầu tiên, doanh thu và số đơn sẽ hiển thị tại đây."
      />
    </SectionCard>
  );
}
