import { useQuery } from '@tanstack/react-query';
import { dataSource } from '@/data';

export function useCampaignResult(storeId: string, campaignId?: string) {
  return useQuery({
    queryKey: ['measure_campaign', storeId, campaignId ?? 'default'],
    queryFn: () =>
      dataSource.getTool(storeId, 'measure_campaign', campaignId ? { campaignId } : undefined),
    enabled: Boolean(storeId),
  });
}
