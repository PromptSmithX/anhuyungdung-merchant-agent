import type { UiCard } from '@/contracts';
import { KpiCard } from './KpiCard';
import { KpiSeriesCard } from './KpiSeriesCard';
import { SameWeekdayCard } from './SameWeekdayCard';
import { AtRiskSummaryCard } from './AtRiskSummaryCard';
import { PromoScenarioCard } from './PromoScenarioCard';
import { HeatmapCard } from './HeatmapCard';

export interface UiCardSlotProps {
  card: UiCard;
  className?: string;
}

/**
 * Renders a verified server-built UiCard. Unknown card kinds are ignored safely.
 */
export function UiCardSlot({ card, className }: UiCardSlotProps) {
  switch (card.kind) {
    case 'kpi':
      return <KpiCard card={card} className={className} />;
    case 'kpi_series':
      return <KpiSeriesCard card={card} className={className} />;
    case 'same_weekday':
      return <SameWeekdayCard card={card} className={className} />;
    case 'at_risk_summary':
      return <AtRiskSummaryCard card={card} className={className} />;
    case 'heatmap':
      return <HeatmapCard card={card} className={className} />;
    case 'promo_scenario':
      return <PromoScenarioCard result={card.result} title={card.title} className={className} />;
    default:
      return null;
  }
}
