import { useQuery } from '@tanstack/react-query';
import { dataSource, type DataSource } from '@/data';
import { MorningBriefOutputSchema, type ToolOutput } from '@/contracts';

export interface UseMorningBriefOptions {
  storeId?: string;
  date?: string;
  dataSource?: DataSource;
}

export function useMorningBrief({
  storeId = 'tiem-banh-an-nhien',
  date,
  dataSource: custom,
}: UseMorningBriefOptions = {}) {
  const ds = custom ?? dataSource;
  return useQuery({
    queryKey: ['morning_brief', storeId, date ?? null],
    queryFn: async (): Promise<ToolOutput<'morning_brief'>> =>
      MorningBriefOutputSchema.parse(await ds.getTool(storeId, 'morning_brief', date ? { date } : undefined)),
  });
}
