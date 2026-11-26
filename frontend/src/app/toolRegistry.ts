import { kpiRenderers } from '@/features/kpis';
import { promoRenderers } from '@/features/promo';
import { briefRenderers } from '@/features/brief';
import { segmentRenderers } from '@/features/segments';
import { riskRenderers } from '@/features/risk';
import { forecastRenderers } from '@/features/forecast';
import { anomalyRenderers } from '@/features/anomaly';
import { campaignRenderers } from '@/features/campaign';

export const toolRegistry = {
  ...briefRenderers,
  ...kpiRenderers,
  ...segmentRenderers,
  ...riskRenderers,
  ...forecastRenderers,
  ...anomalyRenderers,
  ...promoRenderers,
  ...campaignRenderers,
};

export type ToolRegistry = typeof toolRegistry;
