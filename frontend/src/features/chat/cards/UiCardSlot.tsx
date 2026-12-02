import type { ReactNode } from 'react';
import type { UiCard } from '@/contracts';
import { cn } from '@/lib/utils';
import { AgentAvatar } from '../components/AgentAvatar';
import { MarkdownText } from '../components/MarkdownText';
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

function renderCardNode(card: UiCard, className?: string): ReactNode {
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
      return (
        <PromoScenarioCard
          result={card.result}
          view={card.view}
          title={card.title}
          className={className}
        />
      );
    default:
      return null;
  }
}

/**
 * Renders a verified server-built UiCard, optionally followed by a "Moni giải thích" block.
 * Unknown card kinds are ignored safely.
 */
export function UiCardSlot({ card, className }: UiCardSlotProps) {
  const explanation = typeof card.explanation === 'string' ? card.explanation.trim() : '';
  const cardNode = renderCardNode(card, explanation ? undefined : className);
  if (!cardNode) return null;

  if (!explanation) {
    return cardNode;
  }

  return (
    <div className={cn('flex flex-col gap-2 w-full min-w-0', className)}>
      {cardNode}
      <div className="rounded-lg bg-brand-soft border border-brand-border/30 p-3 flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          <AgentAvatar variant="moni" size="xs" />
          <span className="text-caption font-semibold text-brand">Moni giải thích</span>
        </div>
        <MarkdownText content={explanation} className="text-label text-text" />
      </div>
    </div>
  );
}
