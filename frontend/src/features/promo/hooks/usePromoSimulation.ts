import { useQuery } from '@tanstack/react-query';
import { dataSource } from '@/data';

/** Lấy kết quả mô phỏng theo fixture 5/10/15/20% — UI không tự tính công thức. */
export function usePromoSimulation(
  storeId: string,
  discountPct?: number,
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: ['simulate_promo', storeId, discountPct ?? 'default'],
    queryFn: () =>
      dataSource.getTool(storeId, 'simulate_promo', discountPct ? { discountPct } : undefined),
    enabled: Boolean(storeId) && (options.enabled ?? true),
  });
}
