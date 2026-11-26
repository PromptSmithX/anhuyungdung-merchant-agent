import type { ToolOutput } from '@/contracts';
import { PromoSimCard } from './components/PromoSimCard';
import { RecommendationFlow } from './components/RecommendationFlow';

interface RendererProps<T extends 'simulate_promo' | 'draft_campaign'> {
  data: ToolOutput<T>;
  compact?: boolean;
}

export const promoRenderers = {
  simulate_promo: ({ data, compact }: RendererProps<'simulate_promo'>) => (
    <PromoSimCard data={data} compact={compact} />
  ),
  draft_campaign: ({ data, compact }: RendererProps<'draft_campaign'>) => (
    <RecommendationFlow data={data} compact={compact} />
  ),
};
