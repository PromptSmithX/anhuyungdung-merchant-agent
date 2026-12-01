import type { ReactNode } from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MockDataSource } from '@/data';
import { useMerchantSession } from './useMerchantSession';
import { useOverview } from './useOverview';
import { useLedger } from './useLedger';
import { useLedgerInsight } from './useLedgerInsight';

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
  return {
    queryClient,
    Wrapper: ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  };
}

describe('features/partner/hooks', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('useMerchantSession gọi createSession 1 lần và cung cấp snapshot meta', async () => {
    const ds = new MockDataSource({ disableDelay: true });
    const spy = vi.spyOn(ds, 'createSession');
    const { Wrapper } = createWrapper();

    const { result } = renderHook(() => useMerchantSession(ds), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(spy).toHaveBeenCalledTimes(1);
    expect(result.current.snapshot?.referenceLocalDate).toBe('2026-11-30');
    expect(result.current.artifactVersion).toBe('snap-2026-11-30-v1');
  });

  it('useOverview đợi session xong rồi tải dữ liệu tổng quan theo key có artifactVersion', async () => {
    const ds = new MockDataSource({ disableDelay: true });
    const overviewSpy = vi.spyOn(ds, 'getOverview');
    const { Wrapper, queryClient } = createWrapper();

    const { result } = renderHook(() => useOverview(ds), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.overview).not.toBeNull());
    expect(overviewSpy).toHaveBeenCalledTimes(1);
    expect(result.current.overview?.today.totals.paymentValue).toBe(8793000);
    expect(result.current.overview?.today.totals.transactionCount).toBe(66);

    const cached = queryClient.getQueryData(['merchant', 'overview', 'snap-2026-11-30-v1']);
    expect(cached).toBeDefined();
  });

  it('useLedger truyền query & signal và dùng key đầy đủ period/dates/selectedDate', async () => {
    const ds = new MockDataSource({ disableDelay: true });
    const ledgerSpy = vi.spyOn(ds, 'getLedger');
    const { Wrapper, queryClient } = createWrapper();

    const { result, rerender } = renderHook(
      ({ period }: { period: 'today' | 'week' }) => useLedger({ period }, ds),
      {
        wrapper: Wrapper,
        initialProps: { period: 'today' as 'today' | 'week' },
      }
    );

    await waitFor(() => expect(result.current.ledger?.period).toBe('today'));
    expect(ledgerSpy).toHaveBeenCalledWith(
      { period: 'today' },
      expect.any(AbortSignal)
    );
    expect(
      queryClient.getQueryData([
        'merchant',
        'ledger',
        'snap-2026-11-30-v1',
        'today',
        undefined,
        undefined,
        undefined,
      ])
    ).toBeDefined();

    rerender({ period: 'week' });
    await waitFor(() => expect(result.current.ledger?.period).toBe('week'));
    expect(result.current.ledger?.label).toContain('tuần');
  });

  it('useLedgerInsight không gọi khi targetDate = null, gọi khi có ngày', async () => {
    const ds = new MockDataSource({ disableDelay: true });
    const insightSpy = vi.spyOn(ds, 'getLedgerInsight');
    const { Wrapper } = createWrapper();

    const { result, rerender } = renderHook(
      ({ targetDate }: { targetDate: string | null }) => useLedgerInsight(targetDate, ds),
      {
        wrapper: Wrapper,
        initialProps: { targetDate: null as string | null },
      }
    );

    await waitFor(() => expect(result.current.snapshot).not.toBeNull());
    expect(insightSpy).not.toHaveBeenCalled();

    rerender({ targetDate: '2026-11-23' });
    await waitFor(() => expect(result.current.insightData?.targetDate).toBe('2026-11-23'));
    expect(insightSpy).toHaveBeenCalledWith('2026-11-23', expect.any(AbortSignal));
  });

  it('useOverview truyền lỗi khi createSession thất bại', async () => {
    const ds = new MockDataSource({ disableDelay: true });
    vi.spyOn(ds, 'createSession').mockRejectedValueOnce(new Error('Session failed'));
    const { Wrapper } = createWrapper();

    const { result } = renderHook(() => useOverview(ds), { wrapper: Wrapper });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeInstanceOf(Error);
  });
});
