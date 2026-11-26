import { useQuery } from '@tanstack/react-query';
import { dataSource, type DataSource } from '@/data';
import { GetKpisOutputSchema, type ToolArgs, type ToolOutput } from '@/contracts';

export interface UseKpisOptions {
  storeId?: string;
  args?: ToolArgs<'get_kpis'>;
  dataSource?: DataSource;
}

export function useKpis({ storeId = 'tiem-banh-an-nhien', args, dataSource: custom }: UseKpisOptions = {}) {
  const ds = custom ?? dataSource;
  return useQuery({
    queryKey: ['get_kpis', storeId, args ?? null],
    queryFn: async (): Promise<ToolOutput<'get_kpis'>> =>
      GetKpisOutputSchema.parse(await ds.getTool(storeId, 'get_kpis', args)),
  });
}
