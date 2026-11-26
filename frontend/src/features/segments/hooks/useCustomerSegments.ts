import { useQuery } from '@tanstack/react-query';
import { dataSource, type DataSource } from '@/data';
import { SegmentCustomersOutputSchema, type ToolOutput } from '@/contracts';

export interface UseCustomerSegmentsOptions {
  storeId?: string;
  dataSource?: DataSource;
}

export function useCustomerSegments({
  storeId = 'tiem-banh-an-nhien',
  dataSource: custom,
}: UseCustomerSegmentsOptions = {}) {
  const ds = custom ?? dataSource;
  return useQuery({
    queryKey: ['segment_customers', storeId],
    queryFn: async (): Promise<ToolOutput<'segment_customers'>> =>
      SegmentCustomersOutputSchema.parse(await ds.getTool(storeId, 'segment_customers')),
  });
}
