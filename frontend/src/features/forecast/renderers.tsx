import type { ToolOutput } from '@/contracts';
import { ForecastChart } from './components/ForecastChart';

export const forecastRenderers = {
  forecast: ({ data, compact }: { data: ToolOutput<'forecast'>; compact?: boolean }) => (
    <ForecastChart data={data} compact={compact} />
  ),
};
