import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { dataSource } from '@/data';
import type { CampaignDraft } from '@/contracts';
import { usePromoStore } from '../store';

export function useDraftCampaign(storeId: string, campaignId?: string) {
  return useQuery({
    queryKey: ['draft_campaign', storeId, campaignId ?? 'default'],
    queryFn: () =>
      dataSource.getTool(storeId, 'draft_campaign', campaignId ? { campaignId } : undefined),
    enabled: Boolean(storeId),
  });
}

/** Duyệt chiến dịch: chỉ gọi sau khi người dùng bấm xác nhận trong ApproveConfirm. */
export function useApproveCampaign(storeId: string) {
  const queryClient = useQueryClient();
  const setStatus = usePromoStore((s) => s.setStatus);
  return useMutation({
    mutationFn: (draft: CampaignDraft) => dataSource.approveCampaign(storeId, draft),
    onSuccess: (_status, draft) => {
      setStatus(draft.id, 'approved');
      void queryClient.invalidateQueries({ queryKey: ['draft_campaign', storeId] });
    },
  });
}
