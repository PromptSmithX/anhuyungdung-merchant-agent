import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { LedgerQuery } from '@/contracts';
import { dataSource as defaultDataSource, type DataSource } from '@/data';
import { useMerchantSession } from './useMerchantSession';

export function useLedger(ledgerQuery: LedgerQuery, ds: DataSource = defaultDataSource) {
  const session = useMerchantSession(ds);
  const artifactVersion = session.artifactVersion;

  const hasValidRange =
    ledgerQuery.period !== 'custom' ||
    (Boolean(ledgerQuery.startDate) && Boolean(ledgerQuery.endDateExclusive));

  const query = useQuery({
    queryKey: [
      'merchant',
      'ledger',
      artifactVersion,
      ledgerQuery.period,
      ledgerQuery.startDate,
      ledgerQuery.endDateExclusive,
      ledgerQuery.selectedDate,
    ] as const,
    queryFn: ({ signal }) => ds.getLedger(ledgerQuery, signal),
    enabled: Boolean(artifactVersion) && hasValidRange,
    placeholderData: keepPreviousData,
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
    ledger: query.data?.data ?? null,
    isLoading: session.isLoading || (Boolean(artifactVersion) && hasValidRange && query.isLoading),
    isFetching: session.isFetching || query.isFetching,
    isError: session.isError || query.isError,
    error: session.error ?? query.error ?? null,
    refetch,
  };
}
