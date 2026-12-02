import type { UiCard } from '@/contracts';

/**
 * If a turn has both a `heatmap` card and a `kpi_series` card with `groupBy: 'weekday_hour'`
 * for the same `evidenceId`, keep only the heatmap card.
 */
export function dedupeUiCards(cards: readonly UiCard[]): UiCard[] {
  const heatmapEvidenceIds = new Set(
    cards.filter((c) => c.kind === 'heatmap').map((c) => c.evidenceId)
  );
  if (heatmapEvidenceIds.size === 0) return [...cards];
  return cards.filter(
    (c) =>
      !(
        c.kind === 'kpi_series' &&
        c.groupBy === 'weekday_hour' &&
        heatmapEvidenceIds.has(c.evidenceId)
      )
  );
}
