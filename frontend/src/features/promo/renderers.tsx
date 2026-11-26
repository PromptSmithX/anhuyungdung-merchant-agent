import type { ToolOutput } from '@/contracts';
import { PromoSimCard } from './components/PromoSimCard';
import { RecommendationFlow } from './components/RecommendationFlow';

interface RendererProps<T extends 'simulate_promo' | 'draft_campaign'> {
  data: ToolOutput<T>;
  compact?: boolean;
  onViewDetails?: () => void;
}

export const promoRenderers = {
  simulate_promo: ({ data, compact, onViewDetails }: RendererProps<'simulate_promo'>) => (
    <PromoSimCard data={data} compact={compact} onViewDetails={onViewDetails} />
  ),
  draft_campaign: ({ data, compact, onViewDetails }: RendererProps<'draft_campaign'>) => (
    <RecommendationFlow data={data} compact={compact} onViewDetails={onViewDetails} />
  ),
};
