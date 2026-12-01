import { useQuery } from '@tanstack/react-query';
import { dataSource as defaultDataSource, type DataSource } from '@/data';

export const MERCHANT_SESSION_QUERY_KEY = ['merchant', 'session'] as const;

export function useMerchantSession(ds: DataSource = defaultDataSource) {
  const query = useQuery({
    queryKey: MERCHANT_SESSION_QUERY_KEY,
    queryFn: () => ds.createSession(),
    staleTime: Infinity,
    gcTime: Infinity,
  });

  return {
    ...query,
    session: query.data ?? null,
    merchant: query.data?.merchant ?? null,
    snapshot: query.data?.snapshot ?? null,
    artifactVersion: query.data?.snapshot.artifactVersion ?? null,
  };
}
