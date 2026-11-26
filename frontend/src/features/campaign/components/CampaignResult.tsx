import { useCampaignResult } from '../hooks/useCampaignResult';
import { CampaignResultCard } from './CampaignResultCard';

export interface CampaignResultProps {
  storeId?: string;
  campaignId?: string;
  compact?: boolean;
}

/** Màn kết quả chiến dịch: tự lấy dữ liệu, có loading/empty/error. */
export function CampaignResult({ storeId = 'tiem-banh-an-nhien', campaignId, compact }: CampaignResultProps) {
  const q = useCampaignResult(storeId, campaignId);
  return (
    <CampaignResultCard
      data={q.data}
      compact={compact}
      loading={q.isLoading}
      error={q.isError ? (q.error as Error) : null}
      onRetry={() => void q.refetch()}
    />
  );
}
