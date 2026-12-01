import { useQuery } from '@tanstack/react-query';
import { dataSource as defaultDataSource, type DataSource } from '@/data';
import { useMerchantSession } from './useMerchantSession';

export function useLedgerInsight(
  targetDate: string | null,
  ds: DataSource = defaultDataSource
) {
  const session = useMerchantSession(ds);
  const artifactVersion = session.artifactVersion;

  const query = useQuery({
    queryKey: ['merchant', 'ledger-insight', artifactVersion, targetDate] as const,
    queryFn: ({ signal }) => ds.getLedgerInsight(targetDate!, signal),
    enabled: Boolean(artifactVersion && targetDate),
  });

  const refetch = async () => {
    if (session.isError) {
      const res = await session.refetch();
      if (res.isSuccess && targetDate) {
        return query.refetch();
      }
      return res;
    }
    return query.refetch();
  };

  return {
    ...query,
    session: session.session,
    snapshot: session.snapshot,
    envelope: query.data ?? null,
    insightData: query.data?.data ?? null,
    isLoading: session.isLoading || (Boolean(artifactVersion && targetDate) && query.isLoading),
    isFetching: session.isFetching || query.isFetching,
    isError: session.isError || query.isError,
    error: session.error ?? query.error ?? null,
    refetch,
  };
}
