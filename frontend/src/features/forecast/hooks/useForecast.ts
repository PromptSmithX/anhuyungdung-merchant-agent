import { useQuery } from '@tanstack/react-query';
import { dataSource, type DataSource } from '@/data';
import { ForecastOutputSchema, type ToolArgs, type ToolOutput } from '@/contracts';

export interface UseForecastOptions {
  storeId?: string;
  args?: ToolArgs<'forecast'>;
  dataSource?: DataSource;
}

export function useForecast({
  storeId = 'tiem-banh-an-nhien',
  args,
  dataSource: custom,
}: UseForecastOptions = {}) {
  const ds = custom ?? dataSource;
  return useQuery({
    queryKey: ['forecast', storeId, args ?? null],
    queryFn: async (): Promise<ToolOutput<'forecast'>> =>
      ForecastOutputSchema.parse(await ds.getTool(storeId, 'forecast', args)),
  });
}
