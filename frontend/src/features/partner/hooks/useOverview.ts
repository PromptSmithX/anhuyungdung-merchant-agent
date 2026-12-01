import { useQuery } from '@tanstack/react-query';
import { dataSource as defaultDataSource, type DataSource } from '@/data';
import { useMerchantSession } from './useMerchantSession';

export function useOverview(ds: DataSource = defaultDataSource) {
  const session = useMerchantSession(ds);
  const artifactVersion = session.artifactVersion;

  const query = useQuery({
    queryKey: ['merchant', 'overview', artifactVersion] as const,
    queryFn: ({ signal }) => ds.getOverview(signal),
    enabled: Boolean(artifactVersion),
  });

  const refetch = async () => {
    if (session.isError) {
      const res = await session.refetch();
      if (res.isSuccess) {
        return query.refetch();
      }
      return res;
    }
    return query.refetch();
  };

  return {
    ...query,
    session: session.session,
    snapshot: query.data?.data?.snapshot ?? session.snapshot,
    envelope: query.data ?? null,
    overview: query.data?.data ?? null,
    isLoading: session.isLoading || (Boolean(artifactVersion) && query.isLoading),
    isFetching: session.isFetching || query.isFetching,
    isError: session.isError || query.isError,
    error: session.error ?? query.error ?? null,
    refetch,
  };
}
