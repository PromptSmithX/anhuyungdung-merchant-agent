import { useQuery } from '@tanstack/react-query';
import { dataSource, type DataSource } from '@/data';
import { DetectAnomalyOutputSchema, type ToolArgs, type ToolOutput } from '@/contracts';

export interface UseAnomaliesOptions {
  storeId?: string;
  args?: ToolArgs<'detect_anomaly'>;
  dataSource?: DataSource;
}

export function useAnomalies({
  storeId = 'tiem-banh-an-nhien',
  args,
  dataSource: custom,
}: UseAnomaliesOptions = {}) {
  const ds = custom ?? dataSource;
  return useQuery({
    queryKey: ['detect_anomaly', storeId, args ?? null],
    queryFn: async (): Promise<ToolOutput<'detect_anomaly'>> =>
      DetectAnomalyOutputSchema.parse(await ds.getTool(storeId, 'detect_anomaly', args)),
  });
}
