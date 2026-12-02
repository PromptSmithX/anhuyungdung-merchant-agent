import { UiCardSchema, type UiCard } from '../api/dto';
import type { ToolEvidence } from '../domain/context';
import { addDays, daysBetween, isoWeekday } from '../domain/dates';
import { buildHeatmapFromKpiData } from '../domain/heatmap';
import type { VerifiedTurnOutcome } from '../domain/ports';
import type { PromoResult } from '../domain/promo';
import type { AnomalyData } from '../services/anomaly-detection';
import type { AtRiskCoverage, AtRiskData } from '../services/customer-analytics';
import type { KpiData } from '../services/payment-analytics';
import { buildPromoView } from '../services/promotion-simulation';

const MAX_UI_CARDS = 6;
const MAX_SERIES_BARS = 31;
const WEEKDAY_LABELS = [
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
  'Chủ Nhật',
] as const;

/** Collects all evidence IDs referenced by the final answer for a VerifiedTurnOutcome. */
export function getOutcomeReferencedEvidenceIds(outcome: VerifiedTurnOutcome): ReadonlySet<string> {
  const ids = new Set<string>(outcome.referencedEvidenceIds ?? []);
  for (const rec of outcome.recommendations) {
    for (const id of rec.evidenceIds) ids.add(id);
  }
  return ids;
}

function ddMm(localDate: string): string {
  return `${localDate.slice(8, 10)}/${localDate.slice(5, 7)}`;
}

function formatKpiTitle(window: { startLocalDate: string; endLocalDateExclusive: string }): string {
  const start = ddMm(window.startLocalDate);
  const endInclusive = ddMm(addDays(window.endLocalDateExclusive, -1));
  return start === endInclusive
    ? `Tổng hợp kinh doanh ${start}`
    : `Tổng hợp kinh doanh ${start}–${endInclusive}`;
}

function buildKpiComparison(data: KpiData): Extract<UiCard, { kind: 'kpi' }>['comparison'] {
  const comp = data.comparison;
  if (!comp || !comp.comparable) return null;
  let label: string | null = null;
  if (comp.kind === 'previous_period') {
    label = 'so với kỳ trước';
  } else if (comp.kind === 'same_weekday_previous_week') {
    const weekday = WEEKDAY_LABELS[isoWeekday(data.effectiveWindow.startLocalDate) - 1] ?? '';
    label = weekday ? `so với ${weekday} tuần trước` : 'so với cùng thứ tuần trước';
  }
  if (!label) return null;
  return {
    label,
    paymentValueGrowthRate: comp.growthRate.paymentValue ?? null,
    transactionCountGrowthRate: comp.growthRate.transactionCount ?? null,
  };
}

function projectKpiCards(item: ToolEvidence): unknown[] {
  const data = item.result.data as KpiData | null;
  if (!data) return [];
  const groupBy = item.normalizedArgs.group_by as
    | 'none'
    | 'day'
    | 'hour'
    | 'weekday'
    | 'weekday_hour'
    | undefined;
  if (!groupBy || groupBy === 'none') {
    return [
      {
        kind: 'kpi',
        evidenceId: item.evidenceId,
        title: formatKpiTitle(data.effectiveWindow),
        window: data.effectiveWindow,
        hourScope: data.hourScope ?? null,
        totals: {
          paymentValue: data.totals.paymentValue,
          transactionCount: data.totals.transactionCount,
          averagePaymentValue: data.totals.averagePaymentValue,
        },
        comparison: buildKpiComparison(data),
      },
    ];
  }
  if (groupBy === 'weekday_hour') {
    const byHour = new Map<number, { paymentValue: number; observedHours: number }>();
    for (const bucket of data.series) {
      if (typeof bucket.hour !== 'number') continue;
      const current = byHour.get(bucket.hour) ?? { paymentValue: 0, observedHours: 0 };
      current.paymentValue += bucket.paymentValue;
      current.observedHours += bucket.observedHours;
      byHour.set(bucket.hour, current);
    }
    const hours = [...byHour.keys()].sort((a, b) => a - b);
    const rawBars = hours.map((hour) => {
      const entry = byHour.get(hour)!;
      const key = String(hour).padStart(2, '0');
      return {
        key,
        label: `${key}:00–${String(hour + 1).padStart(2, '0')}:00`,
        value: entry.observedHours > 0 ? entry.paymentValue : null,
      };
    });
    const observed = rawBars.filter((b): b is { key: string; label: string; value: number } => b.value !== null);
    const topKey =
      [...observed].sort((a, b) => b.value - a.value || a.key.localeCompare(b.key))[0]?.key ?? null;
    const bottomKey =
      [...observed].sort((a, b) => a.value - b.value || a.key.localeCompare(b.key))[0]?.key ?? null;
    const truncated = rawBars.length > MAX_SERIES_BARS;
    const bars = (truncated ? rawBars.slice(-MAX_SERIES_BARS) : rawBars).map((bar) => ({
      ...bar,
      highlight:
        bar.key === topKey ? ('top' as const) : bar.key === bottomKey ? ('bottom' as const) : null,
    }));
    return [
      {
        kind: 'kpi_series',
        evidenceId: item.evidenceId,
        title: 'Tiền khách trả qua MoMo theo giờ (gộp các thứ)',
        window: data.effectiveWindow,
        groupBy,
        metric: 'payment_value',
        bars,
        truncated,
      },
      {
        kind: 'heatmap',
        evidenceId: item.evidenceId,
        title: 'Biểu đồ Thứ × Giờ',
        data: buildHeatmapFromKpiData(data),
      },
    ];
  }
  const truncated = data.series.length > MAX_SERIES_BARS;
  const kept = truncated ? data.series.slice(-MAX_SERIES_BARS) : data.series;
  const topKey = data.highlights?.top?.[0]?.key ?? null;
  const bottomKey = data.highlights?.bottom?.[0]?.key ?? null;
  const titleByGroup: Record<'day' | 'hour' | 'weekday', string> = {
    day: 'Tiền khách trả qua MoMo theo ngày',
    hour: 'Tiền khách trả qua MoMo theo giờ',
    weekday: 'Tiền khách trả qua MoMo theo thứ',
  };
  return [
    {
      kind: 'kpi_series',
      evidenceId: item.evidenceId,
      title: titleByGroup[groupBy],
      window: data.effectiveWindow,
      groupBy,
      metric: 'payment_value',
      bars: kept.map((bucket) => ({
        key: bucket.key,
        label: bucket.label,
        value: bucket.observedHours > 0 ? bucket.paymentValue : null,
        highlight:
          bucket.key === topKey ? ('top' as const) : bucket.key === bottomKey ? ('bottom' as const) : null,
      })),
      truncated,
    },
  ];
}

function projectAnomalyCard(item: ToolEvidence): unknown | null {
  const data = item.result.data as AnomalyData | null;
  if (!data || data.metric !== 'payment_value') return null;
  const baselines = [...data.baselineDates]
    .filter((entry) => entry.date < data.targetDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)
    .map((entry) => ({
      date: entry.date,
      paymentValue: entry.value,
      transactionCount: 0,
      role: 'baseline' as const,
    }));
  const points = [
    ...baselines,
    {
      date: data.targetDate,
      paymentValue: data.observed,
      transactionCount: 0,
      role: 'target' as const,
    },
  ];
  return {
    kind: 'same_weekday',
    evidenceId: item.evidenceId,
    title: 'So sánh cùng thứ',
    data: {
      targetDate: data.targetDate,
      isoWeekday: data.weekday,
      weekdayLabel: WEEKDAY_LABELS[data.weekday - 1] ?? '',
      metric: 'payment_value',
      points,
      excludedDates: data.excludedDates ?? [],
      baselineMedian: data.baselineMedian ?? null,
      relativeDifference: data.relativeDifference ?? null,
      isAnomaly: data.isAnomaly,
      direction: data.direction,
    },
  };
}

function projectAtRiskCard(item: ToolEvidence): unknown | null {
  const data = item.result.data as AtRiskData | null;
  if (!data) return null;
  const coverage = item.result.coverage as Partial<AtRiskCoverage> | undefined;
  return {
    kind: 'at_risk_summary',
    evidenceId: item.evidenceId,
    title: 'Khách hàng cần quan tâm',
    atRiskCount: data.atRiskCount,
    eligibleCount: data.eligibleCount,
    identificationCoverage:
      typeof coverage?.identificationCoverage === 'number' ? coverage.identificationCoverage : null,
    referencePaymentValue: data.referencePaymentValue,
    aliases: data.items.slice(0, 5).map((entry) => entry.displayAlias),
    cohortPaymentValue: data.cohortPaymentTotal,
    windowDays: daysBetween(data.snapshotWindow.startLocalDate, data.snapshotWindow.endLocalDateExclusive),
    profile: data.profile,
  };
}

function projectPromoCard(item: ToolEvidence, allEvidence: ToolEvidence[]): unknown | null {
  const data = item.result.data as PromoResult | null;
  if (!data) return null;
  const refIds = new Set<string>(data.scenario.evidenceRefs);
  if (typeof item.normalizedArgs.evidence_ref === 'string') {
    refIds.add(item.normalizedArgs.evidence_ref);
  }
  const kpiRef = allEvidence.find(
    (entry) => entry.toolName === 'get_kpis' && refIds.has(entry.evidenceId),
  );
  const kpiData = kpiRef?.result.data as KpiData | null | undefined;
  const view = buildPromoView(data, kpiData?.hourScope ? { hourScope: kpiData.hourScope } : undefined);
  return {
    kind: 'promo_scenario',
    evidenceId: item.evidenceId,
    title: view.headline,
    result: data,
    view,
  };
}

function projectCards(item: ToolEvidence, allEvidence: ToolEvidence[]): unknown[] {
  if (item.toolName === 'get_kpis') return projectKpiCards(item);
  const single =
    item.toolName === 'detect_anomaly'
      ? projectAnomalyCard(item)
      : item.toolName === 'customers_at_risk'
        ? projectAtRiskCard(item)
        : item.toolName === 'simulate_promo'
          ? projectPromoCard(item, allEvidence)
          : null;
  return single ? [single] : [];
}

function lookupCardNote(
  cardNotes: ReadonlyMap<string, string> | Record<string, string> | undefined,
  evidenceId: string,
): string | null {
  if (!cardNotes) return null;
  const note =
    cardNotes instanceof Map
      ? cardNotes.get(evidenceId)
      : typeof (cardNotes as ReadonlyMap<string, string>).get === 'function'
        ? (cardNotes as ReadonlyMap<string, string>).get(evidenceId)
        : (cardNotes as Record<string, string>)[evidenceId];
  return typeof note === 'string' && note.trim() ? note : null;
}

/** Projects verified turn evidence into bounded, schema-validated UI cards (max 6). */
export function buildUiCards(
  evidence: ToolEvidence[],
  referencedIds?: ReadonlySet<string> | Iterable<string>,
  cardNotes?: ReadonlyMap<string, string> | Record<string, string>,
): UiCard[] {
  const eligible = evidence.filter(
    (item) => (item.result.status === 'success' || item.result.status === 'partial') && item.result.data !== null,
  );
  const refSet = referencedIds ? new Set(referencedIds) : new Set<string>();
  const selected = refSet.size > 0 ? eligible.filter((item) => refSet.has(item.evidenceId)) : eligible;
  const cards: UiCard[] = [];
  for (const item of selected) {
    if (cards.length >= MAX_UI_CARDS) break;
    const note = lookupCardNote(cardNotes, item.evidenceId);
    for (const raw of projectCards(item, evidence)) {
      if (cards.length >= MAX_UI_CARDS) break;
      const withNote =
        note && raw && typeof raw === 'object' ? { ...(raw as Record<string, unknown>), explanation: note } : raw;
      const parsed = UiCardSchema.safeParse(withNote);
      if (parsed.success) cards.push(parsed.data);
    }
  }
  return cards;
}
