import { SectionCard } from '@/patterns';
import { ErrorState } from '@/ui';
import type { ToolOutput } from '@/contracts';
import { useKpis, type UseKpisOptions } from '../hooks/useKpis';
import { KpiGrid, KpiGridSkeleton, KpiGridEmpty } from './KpiGrid';
import { PeakHoursHeatmap, PeakHoursHeatmapSkeleton } from './PeakHoursHeatmap';

export interface KpiOverviewProps {
  data: ToolOutput<'get_kpis'>;
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

/** Renderer của tool get_kpis: KPI + (khi không compact) biểu đồ nhiệt giờ cao điểm. */
export function KpiOverview({ data, compact = false, onNavigate }: KpiOverviewProps) {
  return (
    <div className="flex flex-col gap-4">
      <KpiGrid data={data} compact={compact} onNavigate={onNavigate} />
      {!compact && <PeakHoursHeatmap data={data} />}
    </div>
  );
}

export interface KpiOverviewContainerProps extends UseKpisOptions {
  compact?: boolean;
  onNavigate?: (to: string) => void;
}

/** Tự lấy dữ liệu qua hook, xử lý loading / empty / error. */
export function KpiOverviewContainer({ compact = false, onNavigate, ...options }: KpiOverviewContainerProps) {
  const query = useKpis(options);

  if (query.isPending) {
    return (
      <div className="flex flex-col gap-4">
        <KpiGridSkeleton compact={compact} />
        {!compact && <PeakHoursHeatmapSkeleton />}
      </div>
    );
  }
  if (query.isError) {
    return (
      <SectionCard>
        <ErrorState
          title="Không tải được chỉ số kinh doanh"
          onRetry={() => void query.refetch()}
        />
      </SectionCard>
    );
  }
  if (query.data.orders === 0 && query.data.revenue === 0) return <KpiGridEmpty />;
  return <KpiOverview data={query.data} compact={compact} onNavigate={onNavigate} />;
}
