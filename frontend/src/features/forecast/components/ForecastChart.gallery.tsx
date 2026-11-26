import { ForecastOutputSchema } from '@/contracts';
import raw from '@/data/mock/fixtures/tiem-banh-an-nhien/forecast.json';
import { ForecastChart, ForecastChartSkeleton, ForecastChartEmpty, ForecastChartError } from './ForecastChart';

const data = ForecastOutputSchema.parse(raw);

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-caption font-bold text-text-muted uppercase mt-2">{children}</h3>;
}

export function ForecastChartGallery() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-bg">
      <Label>ForecastChart — đầy đủ</Label>
      <ForecastChart data={data} />
      <Label>ForecastChart — compact</Label>
      <div className="w-72">
        <ForecastChart data={data} compact />
      </div>
      <Label>Loading</Label>
      <ForecastChartSkeleton />
      <Label>Empty</Label>
      <ForecastChartEmpty />
      <Label>Error</Label>
      <ForecastChartError onRetry={() => undefined} />
    </div>
  );
}

export default ForecastChartGallery;
