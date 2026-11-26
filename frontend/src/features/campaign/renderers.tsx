import type { ToolOutput } from '@/contracts';
import { CampaignResultCard } from './components/CampaignResultCard';

export const campaignRenderers = {
  measure_campaign: ({
    data,
    compact,
    onViewDetails,
  }: {
    data: ToolOutput<'measure_campaign'>;
    compact?: boolean;
    onViewDetails?: () => void;
  }) => <CampaignResultCard data={data} compact={compact} onViewDetails={onViewDetails} />,
};
