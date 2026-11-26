import { useQuery } from '@tanstack/react-query';
import { dataSource, type DataSource } from '@/data';
import { CustomersAtRiskOutputSchema, type ToolArgs, type ToolOutput } from '@/contracts';

export interface UseCustomersAtRiskOptions {
  storeId?: string;
  args?: ToolArgs<'customers_at_risk'>;
  dataSource?: DataSource;
}

export function useCustomersAtRisk({
  storeId = 'tiem-banh-an-nhien',
  args,
  dataSource: custom,
}: UseCustomersAtRiskOptions = {}) {
  const ds = custom ?? dataSource;
  return useQuery({
    queryKey: ['customers_at_risk', storeId, args ?? null],
    queryFn: async (): Promise<ToolOutput<'customers_at_risk'>> =>
      CustomersAtRiskOutputSchema.parse(await ds.getTool(storeId, 'customers_at_risk', args)),
  });
}
