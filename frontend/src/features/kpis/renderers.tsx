import type { ToolOutput } from '@/contracts';
import { KpiOverview } from './components/KpiOverview';

export interface ToolRendererProps<T> {
  data: T;
  compact?: boolean;
}

export const kpiRenderers = {
  get_kpis: ({ data, compact }: ToolRendererProps<ToolOutput<'get_kpis'>>) => (
    <KpiOverview data={data} compact={compact} />
  ),
};
