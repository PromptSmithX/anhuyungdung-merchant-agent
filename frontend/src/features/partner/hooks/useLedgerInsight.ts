import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { LedgerInsightQuery } from '@/contracts';
export type { LedgerInsightQuery };
import { dataSource as defaultDataSource, type DataSource } from '@/data';
import { useMerchantSession } from './useMerchantSession';

function getInsightParam(insightQuery: LedgerInsightQuery | null): string | null {
  if (!insightQuery) return null;
  if (insightQuery.kind === 'week') return insightQuery.startDate ?? null;
  if (insightQuery.kind === 'month') return insightQuery.month ?? null;
  return insightQuery.targetDate ?? null;
}

export function useLedgerInsight(
  insightQuery: LedgerInsightQuery | null,
  ds: DataSource = defaultDataSource
) {
  const session = useMerchantSession(ds);
  const artifactVersion = session.artifactVersion;
  const param = getInsightParam(insightQuery);
  const hasValidQuery = Boolean(insightQuery && param);

  const query = useQuery({
    queryKey: [
      'merchant',
      'ledger-insight',
      artifactVersion,
      insightQuery?.kind ?? null,
      param,
    ] as const,
    queryFn: ({ signal }) => ds.getLedgerInsight(insightQuery!, signal),
    enabled: Boolean(artifactVersion && hasValidQuery),
    placeholderData: keepPreviousData,
  });

  const refetch = async () => {
    if (session.isError) {
      const res = await session.refetch();
      if (res.isSuccess && hasValidQuery) {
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
    isLoading:
      session.isLoading || (Boolean(artifactVersion && hasValidQuery) && query.isLoading),
    isFetching: session.isFetching || query.isFetching,
    isError: session.isError || query.isError,
    error: session.error ?? query.error ?? null,
    refetch,
  };
}
