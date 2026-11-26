import { useQuery } from '@tanstack/react-query';
import { dataSource, type DataSource } from '@/data';
import { CustomerValueOutputSchema, type ToolArgs, type ToolOutput } from '@/contracts';

export interface UseCustomerValueOptions {
  storeId?: string;
  args?: ToolArgs<'customer_value'>;
  dataSource?: DataSource;
}

export function useCustomerValue({
  storeId = 'tiem-banh-an-nhien',
  args,
  dataSource: custom,
}: UseCustomerValueOptions = {}) {
  const ds = custom ?? dataSource;
  return useQuery({
    queryKey: ['customer_value', storeId, args ?? null],
    queryFn: async (): Promise<ToolOutput<'customer_value'>> =>
      CustomerValueOutputSchema.parse(await ds.getTool(storeId, 'customer_value', args)),
  });
}
