import { GetKpisOutputSchema } from '@/contracts';
import { ErrorState } from '@/ui';
import { SectionCard } from '@/patterns';
import raw from '@/data/mock/fixtures/tiem-banh-an-nhien/get_kpis.json';
import { KpiGrid, KpiGridSkeleton, KpiGridEmpty } from './KpiGrid';
import { PeakHoursHeatmap, PeakHoursHeatmapSkeleton, PeakHoursHeatmapEmpty } from './PeakHoursHeatmap';

const data = GetKpisOutputSchema.parse(raw);

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-caption font-bold text-text-muted uppercase mt-2">{children}</h3>;
}

export function KpiGridGallery() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-bg">
      <Label>KpiGrid — đầy đủ</Label>
      <KpiGrid data={data} />
      <Label>KpiGrid — compact (trong chat)</Label>
      <div className="w-72">
        <KpiGrid data={data} compact />
      </div>
      <Label>KpiGrid — loading</Label>
      <KpiGridSkeleton />
      <Label>KpiGrid — empty</Label>
      <KpiGridEmpty />
      <Label>KpiGrid — error</Label>
      <SectionCard>
        <ErrorState title="Không tải được chỉ số kinh doanh" onRetry={() => undefined} />
      </SectionCard>

      <Label>PeakHoursHeatmap — đầy đủ</Label>
      <PeakHoursHeatmap data={data} />
      <Label>PeakHoursHeatmap — compact</Label>
      <div className="w-72">
        <PeakHoursHeatmap data={data} compact />
      </div>
      <Label>PeakHoursHeatmap — loading</Label>
      <PeakHoursHeatmapSkeleton />
      <Label>PeakHoursHeatmap — empty</Label>
      <PeakHoursHeatmapEmpty />
    </div>
  );
}

export default KpiGridGallery;
