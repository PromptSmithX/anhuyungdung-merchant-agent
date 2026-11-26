// features/promo/index.ts — public API
export { promoRenderers } from './renderers';
export { PromoSimCard } from './components/PromoSimCard';
export { RecommendationCard } from './components/RecommendationCard';
export { RecommendationFlow, RecommendationDetail } from './components/RecommendationFlow';
export { EditDiscountSheet } from './components/EditDiscountSheet';
export { ApproveConfirm } from './components/ApproveConfirm';
export { usePromoSimulation } from './hooks/usePromoSimulation';
export { useDraftCampaign, useApproveCampaign } from './hooks/useDraftCampaign';
export { usePromoStore, useRecommendationState } from './store';
export type { RecommendationStatus } from './store';
