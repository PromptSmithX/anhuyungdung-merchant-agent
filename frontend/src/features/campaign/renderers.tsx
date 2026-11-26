import type { ToolOutput } from '@/contracts';
import { CampaignResultCard } from './components/CampaignResultCard';

export const campaignRenderers = {
  measure_campaign: ({ data, compact }: { data: ToolOutput<'measure_campaign'>; compact?: boolean }) => (
    <CampaignResultCard data={data} compact={compact} />
  ),
};
