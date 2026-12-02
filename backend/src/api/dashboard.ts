import type { RequestContext, ResultStatus } from '../domain/context';
import { addDays, daysBetween, enumerateDates, isLocalDate, isoWeekday } from '../domain/dates';
import { safeDiv } from '../domain/metrics';
import { clipToSnapshot, getPeriodPresets } from '../domain/periods';
import type { CustomerStatsRepo, HourlyRepo, HourlyRow, MerchantProfile, MerchantRepo } from '../domain/ports';
import type { PaymentRepo } from '../repositories/payment.repo';
import { detectAnomaly, type AnomalyData } from '../services/anomaly-detection';
import { getKpis } from '../services/payment-analytics';
import {
  addMonths,
  buildCustomerAttention,
  buildGoldenHour,
  buildHourSlots,
  buildMonthBuckets,
  buildRecentDays,
  buildWeekBuckets,
  calendarMonthRange,
  effectiveSnapshot,
  formatWeekRangeLabel,
  getNewestCompleteMonthKey,
  getNewestCompleteWeekKey,
} from './dashboard-v2';
import {
  HeatmapCellStateSchema,
  LedgerInsightQuerySchema,
  LedgerPeriodSchema,
  LedgerQuerySchema,
  type Heatmap,
  type LedgerData,
  type LedgerInsightData,
  type OverviewData,
  type SameWeekday,
  type WindowSchema,
} from './dto';
import { ApiHttpError, jsonOk } from './errors';
import {
  buildGoldenHourInsight,
  buildMonthInsight,
  buildRecentDayInsight,
  buildSameWeekdayInsight,
  buildWeekInsight,
  formatShortDate,
  getWeekdayLabel,
} from './insight';
import { getSnapshotMeta } from '../config';
import type { z } from 'zod';

type Window = z.infer<typeof WindowSchema>;
type HeatmapCellState = z.infer<typeof HeatmapCellStateSchema>;
type LedgerPeriod = z.infer<typeof LedgerPeriodSchema>;

export interface DashboardDeps {
  hourly: HourlyRepo;
  customers: CustomerStatsRepo;
  merchant: MerchantRepo;
  payments: PaymentRepo;
}

const STATUS_RANK: Record<ResultStatus, number> = {
  success: 0,
  partial: 1,
  not_feasible: 2,
  insufficient_data: 3,
  error: 4,
};

function worstStatus(statuses: ResultStatus[]): ResultStatus {
  let worst: ResultStatus = 'success';
  for (const s of statuses) {
    if (STATUS_RANK[s] > STATUS_RANK[worst]) worst = s;
  }
  return worst;
}

function dedupLimitations(lists: string[][]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const list of lists) {
    for (const item of list) {
      if (!seen.has(item)) {
        seen.add(item);
        out.push(item);
      }
    }
  }
  return out;
}

function round4(n: number): number {
  return Math.round(n * 10_000) / 10_000;
}

async function requireMerchant(ctx: RequestContext, deps: DashboardDeps): Promise<MerchantProfile> {
  const merchant = await deps.merchant.getMerchant(ctx.merchantId);
  if (!merchant) {
    throw new ApiHttpError(503, 'UNAVAILABLE', 'Không tìm thấy thông tin cửa hàng.', true);
  }
  return merchant;
}

async function buildSameWeekdayDTO(
  ctx: RequestContext,
  targetDate: string,
  anomaly: AnomalyData | null,
  deps: { hourly: HourlyRepo; merchant: MerchantProfile },
): Promise<SameWeekday | null> {
  if (!anomaly) return null;

  const allDates = [
    ...anomaly.baselineDates.map((d) => d.date),
    targetDate,
  ].sort((a, b) => a.localeCompare(b));
  const minDate = allDates[0] ?? targetDate;

  const rows = await deps.hourly.getHourly({
    merchantId: ctx.merchantId,
    artifactVersion: ctx.snapshot.version,
    startLocalDate: minDate,
    endLocalDateExclusive: addDays(targetDate, 1),
    hourStart: deps.merchant.openingHour,
    hourEndExclusive: deps.merchant.closingHour,
  });

  const txByDate = new Map<string, number>();
  for (const r of rows) {
    txByDate.set(r.localDate, (txByDate.get(r.localDate) ?? 0) + r.transactionCount);
  }

  const baselinePoints = [...anomaly.baselineDates]
    .filter((b) => b.date < targetDate)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-8)
    .map((b) => ({
      date: b.date,
      paymentValue: b.value,
      transactionCount: txByDate.get(b.date) ?? 0,
      role: 'baseline' as const,
    }));

  const points: SameWeekday['points'] = [
    ...baselinePoints,
    {
      date: targetDate,
      paymentValue: anomaly.observed,
      transactionCount: txByDate.get(targetDate) ?? 0,
      role: 'target',
    },
  ];

  const excludedDates = [...anomaly.excludedDates].sort((a, b) => a.date.localeCompare(b.date));

  return {
    targetDate,
    isoWeekday: anomaly.weekday,
    weekdayLabel: getWeekdayLabel(targetDate),
    metric: 'payment_value',
    points,
    excludedDates,
    baselineMedian: anomaly.baselineMedian,
    relativeDifference: anomaly.relativeDifference,
    isAnomaly: anomaly.isAnomaly,
    direction: anomaly.direction,
  };
}

async function buildHeatmap(
  ctx: RequestContext,
  window: Window,
  deps: { hourly: HourlyRepo; merchant: MerchantProfile },
): Promise<{
  heatmap: Heatmap;
  status: ResultStatus;
  limitations: string[];
}> {
  const { openingHour, closingHour } = deps.merchant;
  const rowsMeta: Heatmap['rows'] = [
    { isoWeekday: 1, label: 'T2' },
    { isoWeekday: 2, label: 'T3' },
    { isoWeekday: 3, label: 'T4' },
    { isoWeekday: 4, label: 'T5' },
    { isoWeekday: 5, label: 'T6' },
    { isoWeekday: 6, label: 'T7' },
    { isoWeekday: 7, label: 'CN' },
  ];

  const columns: Heatmap['columns'] = buildHourSlots(openingHour, closingHour).map((slot) => ({
    hourStart: slot.hourStart,
    hourEndExclusive: slot.hourEndExclusive,
    label: `${String(slot.hourStart).padStart(2, '0')}h–${String(slot.hourEndExclusive).padStart(2, '0')}h`,
  }));

  const [kpiRes, hourlyRows] = await Promise.all([
    getKpis(
      ctx,
      {
        startDate: window.startLocalDate,
        endDateExclusive: window.endLocalDateExclusive,
        groupBy: 'weekday_hour',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      deps,
    ),
    deps.hourly.getHourly({
      merchantId: ctx.merchantId,
      artifactVersion: ctx.snapshot.version,
      startLocalDate: window.startLocalDate,
      endLocalDateExclusive: window.endLocalDateExclusive,
      hourStart: openingHour,
      hourEndExclusive: closingHour,
    }),
  ]);

  const map = new Map<string, HourlyRow>();
  for (const r of hourlyRows) {
    map.set(`${r.localDate}/${r.localHour}`, r);
  }

  const datesByWeekday = new Map<number, string[]>();
  for (let w = 1; w <= 7; w++) datesByWeekday.set(w, []);
  for (const d of enumerateDates(window.startLocalDate, window.endLocalDateExclusive)) {
    datesByWeekday.get(isoWeekday(d))!.push(d);
  }

  interface RawCell {
    isoWeekday: number;
    hourStart: number;
    hourEndExclusive: number;
    state: HeatmapCellState;
    paymentValue: number;
    transactionCount: number;
    observedDays: number;
    avgPaymentValuePerObservedDay: number | null;
    avgTransactionCountPerObservedDay: number | null;
  }

  const rawCells: RawCell[] = [];
  let maxAvg = 0;

  for (const row of rowsMeta) {
    const wDates = datesByWeekday.get(row.isoWeekday) ?? [];
    for (const col of columns) {
      const closed = col.hourStart < openingHour || col.hourEndExclusive > closingHour;
      if (closed) {
        rawCells.push({
          isoWeekday: row.isoWeekday,
          hourStart: col.hourStart,
          hourEndExclusive: col.hourEndExclusive,
          state: 'closed',
          paymentValue: 0,
          transactionCount: 0,
          observedDays: 0,
          avgPaymentValuePerObservedDay: null,
          avgTransactionCountPerObservedDay: null,
        });
        continue;
      }

      const slotHours: number[] = [];
      for (let h = col.hourStart; h < col.hourEndExclusive; h++) slotHours.push(h);

      let observedDays = 0;
      let paymentValue = 0;
      let transactionCount = 0;

      for (const d of wDates) {
        const fullCoverage = slotHours.every((h) => map.has(`${d}/${h}`));
        if (!fullCoverage) continue;
        observedDays++;
        for (const h of slotHours) {
          const entry = map.get(`${d}/${h}`)!;
          paymentValue += entry.paymentValue;
          transactionCount += entry.transactionCount;
        }
      }

      if (observedDays === 0) {
        rawCells.push({
          isoWeekday: row.isoWeekday,
          hourStart: col.hourStart,
          hourEndExclusive: col.hourEndExclusive,
          state: 'no_coverage',
          paymentValue: 0,
          transactionCount: 0,
          observedDays: 0,
          avgPaymentValuePerObservedDay: null,
          avgTransactionCountPerObservedDay: null,
        });
      } else if (transactionCount === 0) {
        rawCells.push({
          isoWeekday: row.isoWeekday,
          hourStart: col.hourStart,
          hourEndExclusive: col.hourEndExclusive,
          state: 'zero',
          paymentValue,
          transactionCount: 0,
          observedDays,
          avgPaymentValuePerObservedDay: 0,
          avgTransactionCountPerObservedDay: 0,
        });
      } else {
        const avgVal = paymentValue / observedDays;
        const avgCnt = transactionCount / observedDays;
        if (avgVal > maxAvg) maxAvg = avgVal;
        rawCells.push({
          isoWeekday: row.isoWeekday,
          hourStart: col.hourStart,
          hourEndExclusive: col.hourEndExclusive,
          state: 'observed',
          paymentValue,
          transactionCount,
          observedDays,
          avgPaymentValuePerObservedDay: avgVal,
          avgTransactionCountPerObservedDay: avgCnt,
        });
      }
    }
  }

  let peak: Heatmap['peak'] = null;
  let peakAvg = 0;

  const cells: Heatmap['cells'] = rawCells.map((c) => {
    let intensity: number | null = null;
    if (c.state === 'zero') {
      intensity = 0;
    } else if (c.state === 'observed' && c.avgPaymentValuePerObservedDay !== null) {
      intensity = maxAvg > 0 ? round4(c.avgPaymentValuePerObservedDay / maxAvg) : 0;
      if (c.avgPaymentValuePerObservedDay > peakAvg) {
        peakAvg = c.avgPaymentValuePerObservedDay;
        peak = { isoWeekday: c.isoWeekday, hourStart: c.hourStart };
      }
    }
    return {
      ...c,
      intensity,
    };
  });

  return {
    heatmap: {
      window,
      rows: rowsMeta,
      columns,
      cells,
      peak,
      valueBasis: 'avg_payment_value_per_observed_day',
    },
    status: kpiRes.status,
    limitations: kpiRes.limitations,
  };
}

export async function handleOverview(ctx: RequestContext, deps: DashboardDeps): Promise<Response> {
  const merchant = await requireMerchant(ctx, deps);
  const snapshotMeta = getSnapshotMeta();
  const ref = ctx.snapshot.referenceLocalDate;
  const refYear = Number(ref.slice(0, 4));
  const refMonth = Number(ref.slice(5, 7));

  const monthSpecs = [-3, -2, -1, 0].map((delta) => {
    const { year, month } = addMonths(refYear, refMonth, delta);
    const cal = calendarMonthRange(year, month);
    const clip = clipToSnapshot(cal.startLocalDate, cal.endLocalDateExclusive, ctx.snapshot);
    return { ...cal, label: cal.paddedLabel, clip };
  });

  const [todayKpi, monthKpis, anomalyRes, recentItems, goldenHour, customersRes] =
    await Promise.all([
      getKpis(
        ctx,
        {
          startDate: ref,
          endDateExclusive: addDays(ref, 1),
          groupBy: 'none',
          compareWith: 'none',
          hourStart: null,
          hourEndExclusive: null,
        },
        { hourly: deps.hourly, merchant },
      ),
      Promise.all(
        monthSpecs.map((m) =>
          m.clip.empty
            ? Promise.resolve(null)
            : getKpis(
                ctx,
                {
                  startDate: m.clip.effectiveStart,
                  endDateExclusive: m.clip.effectiveEndExclusive,
                  groupBy: 'none',
                  compareWith: 'none',
                  hourStart: null,
                  hourEndExclusive: null,
                },
                { hourly: deps.hourly, merchant },
              ),
        ),
      ),
      detectAnomaly(
        ctx,
        {
          targetDate: ref,
          metric: 'payment_value',
          lookbackWeeks: 8,
          hourEndExclusive: null,
        },
        { hourly: deps.hourly, merchant },
      ),
      deps.payments.getRecentPayments({
        merchantId: ctx.merchantId,
        beforeUtc: ctx.snapshot.dataAsOf,
        timezone: merchant.timezone,
        limit: 10,
      }),
      buildGoldenHour(ctx, merchant, deps.hourly),
      buildCustomerAttention(ctx, merchant, {
        customers: deps.customers,
        hourly: deps.hourly,
      }),
    ]);

  const bars: OverviewData['month']['bars'] = [];
  const barCoverages: Array<{ partial: boolean; ratio: number; paymentValue: number }> = [];
  const activeMonthKpis = monthKpis.filter((k): k is NonNullable<typeof k> => k !== null);

  for (let i = 0; i < monthSpecs.length; i++) {
    const spec = monthSpecs[i]!;
    const kpi = monthKpis[i];
    if (!kpi) continue;
    const paymentValue = kpi.data?.totals.paymentValue ?? 0;
    const partial = spec.clip.clipped;
    bars.push({
      month: spec.monthKey,
      label: spec.label,
      paymentValue,
      partial,
    });
    const ratio =
      kpi.coverage.expectedHours > 0
        ? kpi.coverage.observedHours / kpi.coverage.expectedHours
        : 0;
    barCoverages.push({ partial, ratio, paymentValue });
  }

  const thisMonthPreset = getPeriodPresets(ctx.snapshot).this_month;
  const currentBarIdx = monthSpecs.length - 1;
  const currentMonthKpi = monthKpis[currentBarIdx];

  let previousMonthGrowthRate: number | null = null;
  if (barCoverages.length >= 2) {
    const curr = barCoverages[barCoverages.length - 1]!;
    const prev = barCoverages[barCoverages.length - 2]!;
    if (!curr.partial && !prev.partial && curr.ratio >= 0.95 && prev.ratio >= 0.95 && prev.paymentValue > 0) {
      previousMonthGrowthRate = safeDiv(curr.paymentValue - prev.paymentValue, prev.paymentValue);
    }
  }

  const todayTotals = todayKpi.data?.totals ?? {
    paymentValue: 0,
    transactionCount: 0,
    averagePaymentValue: null,
  };
  const monthTotals = currentMonthKpi?.data?.totals ?? {
    paymentValue: 0,
    transactionCount: 0,
    averagePaymentValue: null,
  };

  const insight =
    goldenHour && goldenHour.growthRate !== null
      ? buildGoldenHourInsight({
          date: goldenHour.date,
          hourStart: goldenHour.hourStart,
          hourEndExclusive: goldenHour.hourEndExclusive,
          label: goldenHour.label,
          growthRate: goldenHour.growthRate,
          artifactVersion: ctx.snapshot.version,
        })
      : buildSameWeekdayInsight({
          source: 'overview',
          targetDate: ref,
          artifactVersion: ctx.snapshot.version,
          anomaly: anomalyRes.data,
          observedTotals: todayTotals,
        });

  const data: OverviewData = {
    snapshot: snapshotMeta,
    today: {
      date: ref,
      totals: {
        paymentValue: todayTotals.paymentValue,
        transactionCount: todayTotals.transactionCount,
        averagePaymentValue: todayTotals.averagePaymentValue,
      },
      observedHours: todayKpi.coverage.observedHours,
      expectedHours: todayKpi.coverage.expectedHours,
    },
    month: {
      label: `tháng ${refMonth}`,
      window: {
        startLocalDate: thisMonthPreset.startLocalDate,
        endLocalDateExclusive: thisMonthPreset.endLocalDateExclusive,
      },
      totals: {
        paymentValue: monthTotals.paymentValue,
        transactionCount: monthTotals.transactionCount,
        averagePaymentValue: monthTotals.averagePaymentValue,
      },
      previousMonthGrowthRate,
      bars,
    },
    insight,
    recentPayments: {
      supported: true,
      items: recentItems,
    },
    goldenHour,
    customers: customersRes.customers,
  };

  const status = worstStatus([
    todayKpi.status,
    ...activeMonthKpis.map((k) => k.status),
    anomalyRes.status,
    customersRes.status,
  ]);
  const limitations = dedupLimitations([
    todayKpi.limitations,
    ...activeMonthKpis.map((k) => k.limitations),
    anomalyRes.limitations,
    customersRes.limitations,
  ]);

  return jsonOk({
    status,
    dataAsOf: ctx.snapshot.dataAsOf,
    artifactVersion: ctx.snapshot.version,
    coverage: {
      todayObservedHours: todayKpi.coverage.observedHours,
      todayExpectedHours: todayKpi.coverage.expectedHours,
      monthObservedHours: currentMonthKpi?.coverage.observedHours ?? 0,
      monthExpectedHours: currentMonthKpi?.coverage.expectedHours ?? 0,
      identificationCoverage: customersRes.identificationCoverage,
    },
    limitations,
    errorCode: null,
    requestId: ctx.requestId,
    data,
  });
}

function buildLedgerLabel(period: LedgerPeriod, window: Window): string {
  if (period === 'today') {
    return `Doanh thu hôm nay (${formatShortDate(window.startLocalDate)})`;
  }
  const inclusiveEnd = addDays(window.endLocalDateExclusive, -1);
  if (period === 'week') {
    if (window.startLocalDate === inclusiveEnd) {
      return `Doanh thu tuần này (${formatShortDate(window.startLocalDate)})`;
    }
    return `Doanh thu tuần này (${formatShortDate(window.startLocalDate)} – ${formatShortDate(inclusiveEnd)})`;
  }
  if (period === 'month') {
    return `Doanh thu tháng ${Number(window.startLocalDate.slice(5, 7))}`;
  }
  return `Kỳ tùy chỉnh (${formatShortDate(window.startLocalDate)} – ${formatShortDate(inclusiveEnd)})`;
}

function isInsideSnapshot(localDate: string, ctx: RequestContext): boolean {
  return (
    isLocalDate(localDate) &&
    localDate >= ctx.snapshot.startLocalDate &&
    localDate < ctx.snapshot.endLocalDateExclusive &&
    localDate <= ctx.snapshot.referenceLocalDate
  );
}

export async function handleLedger(
  ctx: RequestContext,
  url: URL,
  deps: DashboardDeps,
): Promise<Response> {
  const rawQuery = {
    period: url.searchParams.get('period') || undefined,
    startDate: url.searchParams.get('startDate') || undefined,
    endDateExclusive: url.searchParams.get('endDateExclusive') || undefined,
    selectedDate: url.searchParams.get('selectedDate') || undefined,
  };

  const parsed = LedgerQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Tham số bộ lọc sổ thu chi không hợp lệ.');
  }

  const { period, startDate, endDateExclusive, selectedDate: rawSelected } = parsed.data;
  const presets = getPeriodPresets(ctx.snapshot);

  let window: Window;
  if (period === 'custom') {
    if (
      !startDate ||
      !endDateExclusive ||
      !isLocalDate(startDate) ||
      !isLocalDate(endDateExclusive) ||
      startDate >= endDateExclusive ||
      daysBetween(startDate, endDateExclusive) > 180 ||
      startDate < ctx.snapshot.startLocalDate ||
      endDateExclusive > ctx.snapshot.endLocalDateExclusive
    ) {
      throw new ApiHttpError(
        400,
        'INVALID_INPUT',
        'Khoảng ngày tùy chỉnh không hợp lệ hoặc nằm ngoài phạm vi dữ liệu (tối đa 180 ngày).',
      );
    }
    window = { startLocalDate: startDate, endLocalDateExclusive: endDateExclusive };
  } else {
    if (startDate !== undefined || endDateExclusive !== undefined) {
      throw new ApiHttpError(
        400,
        'INVALID_INPUT',
        'Chỉ truyền startDate và endDateExclusive khi chọn kỳ tùy chỉnh.',
      );
    }
    const preset =
      period === 'today'
        ? presets.today
        : period === 'week'
          ? presets.this_week
          : presets.this_month;
    window = {
      startLocalDate: preset.startLocalDate,
      endLocalDateExclusive: preset.endLocalDateExclusive,
    };
  }

  let selectedDate: string;
  if (rawSelected !== undefined) {
    if (!isInsideSnapshot(rawSelected, ctx)) {
      throw new ApiHttpError(
        400,
        'INVALID_INPUT',
        'Ngày được chọn nằm ngoài phạm vi dữ liệu.',
      );
    }
    selectedDate = rawSelected;
  } else {
    const windowEndInclusive = addDays(window.endLocalDateExclusive, -1);
    selectedDate =
      windowEndInclusive <= ctx.snapshot.referenceLocalDate
        ? windowEndInclusive
        : ctx.snapshot.referenceLocalDate;
    if (selectedDate < ctx.snapshot.startLocalDate) {
      selectedDate = ctx.snapshot.startLocalDate;
    }
  }

  const merchant = await requireMerchant(ctx, deps);
  let heatmapWindow: Window =
    period === 'today'
      ? {
          startLocalDate: presets.this_month.startLocalDate,
          endLocalDateExclusive: presets.this_month.endLocalDateExclusive,
        }
      : window;
  const heatmapBucketKey =
    period === 'week'
      ? getNewestCompleteWeekKey(ctx.snapshot)
      : period === 'month'
        ? getNewestCompleteMonthKey(ctx.snapshot)
        : null;
  if (heatmapBucketKey) {
    const bucketWindow =
      period === 'week'
        ? {
            startLocalDate: heatmapBucketKey,
            endLocalDateExclusive: addDays(heatmapBucketKey, 7),
          }
        : calendarMonthRange(Number(heatmapBucketKey.slice(0, 4)), Number(heatmapBucketKey.slice(5, 7)));
    heatmapWindow = {
      startLocalDate:
        bucketWindow.startLocalDate < ctx.snapshot.startLocalDate
          ? ctx.snapshot.startLocalDate
          : bucketWindow.startLocalDate,
      endLocalDateExclusive: bucketWindow.endLocalDateExclusive,
    };
  }

  const [ledgerKpi, heatmapRes, customersRes, anomalyRes, comparisonBuckets] = await Promise.all([
    getKpis(
      ctx,
      {
        startDate: window.startLocalDate,
        endDateExclusive: window.endLocalDateExclusive,
        groupBy: 'day',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly: deps.hourly, merchant },
    ),
    buildHeatmap(ctx, heatmapWindow, { hourly: deps.hourly, merchant }),
    buildCustomerAttention(ctx, merchant, {
      customers: deps.customers,
      hourly: deps.hourly,
    }),
    detectAnomaly(
      ctx,
      {
        targetDate: selectedDate,
        metric: 'payment_value',
        lookbackWeeks: 8,
        hourEndExclusive: null,
      },
      { hourly: deps.hourly, merchant },
    ),
    (async () => {
      if (period === 'today') {
        return {
          recentDays: await buildRecentDays(ctx, selectedDate, merchant, deps.hourly),
          weeks: null,
          months: null,
          selectedBucketKey: null,
        };
      }
      if (period === 'week') {
        const { weeks, selectedBucketKey } = await buildWeekBuckets(ctx, merchant, deps.hourly);
        return { recentDays: null, weeks, months: null, selectedBucketKey };
      }
      if (period === 'month') {
        const { months, selectedBucketKey } = await buildMonthBuckets(ctx, merchant, deps.hourly);
        return { recentDays: null, weeks: null, months, selectedBucketKey };
      }
      return { recentDays: null, weeks: null, months: null, selectedBucketKey: null };
    })(),
  ]);

  const daily: LedgerData['daily'] = (ledgerKpi.data?.series ?? []).map((b) => ({
    date: b.key,
    paymentValue: b.paymentValue,
    transactionCount: b.transactionCount,
    observed: b.observedHours > 0,
  }));

  let observedForInsight: { paymentValue: number; transactionCount: number } | null = null;
  if (!anomalyRes.data) {
    const inDaily = daily.find((d) => d.date === selectedDate && d.observed);
    if (inDaily) {
      observedForInsight = {
        paymentValue: inDaily.paymentValue,
        transactionCount: inDaily.transactionCount,
      };
    } else {
      const dayKpi = await getKpis(
        ctx,
        {
          startDate: selectedDate,
          endDateExclusive: addDays(selectedDate, 1),
          groupBy: 'none',
          compareWith: 'none',
          hourStart: null,
          hourEndExclusive: null,
        },
        { hourly: deps.hourly, merchant },
      );
      if (dayKpi.data && dayKpi.coverage.observedHours > 0) {
        observedForInsight = {
          paymentValue: dayKpi.data.totals.paymentValue,
          transactionCount: dayKpi.data.totals.transactionCount,
        };
      }
    }
  }

  const sameWeekday = await buildSameWeekdayDTO(ctx, selectedDate, anomalyRes.data, {
    hourly: deps.hourly,
    merchant,
  });

  const insight = buildSameWeekdayInsight({
    source: 'ledger_chart',
    targetDate: selectedDate,
    artifactVersion: ctx.snapshot.version,
    anomaly: anomalyRes.data,
    observedTotals: observedForInsight,
  });

  const extraLimitations: string[] = [];
  if (period === 'today') {
    extraLimitations.push(
      'Bản đồ nhiệt theo khung giờ sử dụng dữ liệu tháng hiện tại do dữ liệu một ngày không đủ phân bổ theo thứ.',
    );
  }

  const totals = ledgerKpi.data?.totals ?? {
    paymentValue: 0,
    transactionCount: 0,
    averagePaymentValue: null,
  };

  const data: LedgerData = {
    snapshot: getSnapshotMeta(),
    period,
    window,
    label: buildLedgerLabel(period, window),
    totals: {
      paymentValue: totals.paymentValue,
      transactionCount: totals.transactionCount,
      averagePaymentValue: totals.averagePaymentValue,
    },
    daily,
    selectedDate,
    sameWeekday,
    insight,
    heatmap: heatmapRes.heatmap,
    customers: customersRes.customers,
    recentDays: comparisonBuckets.recentDays,
    weeks: comparisonBuckets.weeks,
    months: comparisonBuckets.months,
    selectedBucketKey: comparisonBuckets.selectedBucketKey,
  };

  const status = worstStatus([
    ledgerKpi.status,
    heatmapRes.status,
    customersRes.status,
    anomalyRes.status,
  ]);
  const limitations = dedupLimitations([
    extraLimitations,
    ledgerKpi.limitations,
    heatmapRes.limitations,
    customersRes.limitations,
    anomalyRes.limitations,
  ]);

  return jsonOk({
    status,
    dataAsOf: ctx.snapshot.dataAsOf,
    artifactVersion: ctx.snapshot.version,
    coverage: {
      observedHours: ledgerKpi.coverage.observedHours,
      expectedHours: ledgerKpi.coverage.expectedHours,
      identificationCoverage: customersRes.identificationCoverage,
    },
    limitations,
    errorCode: null,
    requestId: ctx.requestId,
    data,
  });
}

function toKpiTotals(t: {
  paymentValue: number;
  transactionCount: number;
  averagePaymentValue: number | null;
}) {
  return {
    paymentValue: t.paymentValue,
    transactionCount: t.transactionCount,
    averagePaymentValue: t.averagePaymentValue,
  };
}

function insufficientInsightResponse(
  ctx: RequestContext,
  limitation: string,
  extraLimitations: string[] = [],
  coverage: Record<string, unknown> = {},
): Response {
  return jsonOk({
    status: 'insufficient_data',
    dataAsOf: ctx.snapshot.dataAsOf,
    artifactVersion: ctx.snapshot.version,
    coverage,
    limitations: dedupLimitations([[limitation], extraLimitations]),
    errorCode: null,
    requestId: ctx.requestId,
    data: null,
  });
}

export async function handleLedgerInsight(
  ctx: RequestContext,
  url: URL,
  deps: DashboardDeps,
): Promise<Response> {
  const rawKind = url.searchParams.get('kind') || undefined;
  const rawTargetDate = url.searchParams.get('targetDate') || undefined;
  const rawStartDate = url.searchParams.get('startDate') || undefined;
  const rawMonth = url.searchParams.get('month') || undefined;

  const normalizedQuery = {
    kind:
      rawKind ??
      (rawTargetDate !== undefined && rawStartDate === undefined && rawMonth === undefined
        ? 'same_weekday'
        : undefined),
    targetDate: rawTargetDate,
    startDate: rawStartDate,
    month: rawMonth,
  };

  const parsed = LedgerInsightQuerySchema.safeParse(normalizedQuery);
  if (!parsed.success) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Tham số truy vấn phân tích không hợp lệ.');
  }

  const { kind, targetDate, startDate, month } = parsed.data;
  const merchant = await requireMerchant(ctx, deps);
  const snap = effectiveSnapshot(ctx.snapshot);

  if (kind === 'same_weekday') {
    if (!targetDate || !isInsideSnapshot(targetDate, ctx)) {
      throw new ApiHttpError(
        400,
        'INVALID_INPUT',
        'Ngày targetDate không hợp lệ hoặc nằm ngoài phạm vi dữ liệu.',
      );
    }

    const [anomalyRes, dayKpi] = await Promise.all([
      detectAnomaly(
        ctx,
        {
          targetDate,
          metric: 'payment_value',
          lookbackWeeks: 8,
          hourEndExclusive: null,
        },
        { hourly: deps.hourly, merchant },
      ),
      getKpis(
        ctx,
        {
          startDate: targetDate,
          endDateExclusive: addDays(targetDate, 1),
          groupBy: 'none',
          compareWith: 'none',
          hourStart: null,
          hourEndExclusive: null,
        },
        { hourly: deps.hourly, merchant },
      ),
    ]);

    if (!dayKpi.data || dayKpi.coverage.observedHours === 0) {
      return insufficientInsightResponse(
        ctx,
        'Chưa có dữ liệu thanh toán cho ngày đã chọn.',
        dayKpi.limitations,
        {
          observedHours: dayKpi.coverage.observedHours,
          expectedHours: dayKpi.coverage.expectedHours,
        },
      );
    }

    const totals = toKpiTotals(dayKpi.data.totals);
    const observedTotals = !anomalyRes.data
      ? { paymentValue: totals.paymentValue, transactionCount: totals.transactionCount }
      : null;

    const sameWeekday = await buildSameWeekdayDTO(ctx, targetDate, anomalyRes.data, {
      hourly: deps.hourly,
      merchant,
    });
    const insight = buildSameWeekdayInsight({
      source: 'ledger_chart',
      targetDate,
      artifactVersion: ctx.snapshot.version,
      anomaly: anomalyRes.data,
      observedTotals,
    });

    const data: LedgerInsightData = {
      kind: 'same_weekday',
      label: `Doanh thu ngày ${formatShortDate(targetDate)}`,
      totals,
      targetDate,
      window: { startLocalDate: targetDate, endLocalDateExclusive: addDays(targetDate, 1) },
      sameWeekday,
      insight,
    };

    return jsonOk({
      status: anomalyRes.status,
      dataAsOf: ctx.snapshot.dataAsOf,
      artifactVersion: ctx.snapshot.version,
      coverage: {
        observedHours: anomalyRes.coverage.observedHours,
        expectedHours: anomalyRes.coverage.expectedHours,
        baselineObserved: anomalyRes.coverage.baselineObserved,
        baselineCandidates: anomalyRes.coverage.baselineCandidates,
      },
      limitations: dedupLimitations([anomalyRes.limitations]),
      errorCode: null,
      requestId: ctx.requestId,
      data,
    });
  }

  if (kind === 'recent_day') {
    if (!targetDate || !isInsideSnapshot(targetDate, ctx)) {
      throw new ApiHttpError(
        400,
        'INVALID_INPUT',
        'Ngày targetDate không hợp lệ hoặc nằm ngoài phạm vi dữ liệu.',
      );
    }

    const rawPrevStart = addDays(targetDate, -7);
    const prevStart =
      rawPrevStart > ctx.snapshot.startLocalDate ? rawPrevStart : ctx.snapshot.startLocalDate;
    const hasPrevWindow = prevStart < targetDate;

    const [dayKpi, prevKpi] = await Promise.all([
      getKpis(
        ctx,
        {
          startDate: targetDate,
          endDateExclusive: addDays(targetDate, 1),
          groupBy: 'none',
          compareWith: 'none',
          hourStart: null,
          hourEndExclusive: null,
        },
        { hourly: deps.hourly, merchant },
      ),
      hasPrevWindow
        ? getKpis(
            ctx,
            {
              startDate: prevStart,
              endDateExclusive: targetDate,
              groupBy: 'day',
              compareWith: 'none',
              hourStart: null,
              hourEndExclusive: null,
            },
            { hourly: deps.hourly, merchant },
          )
        : Promise.resolve(null),
    ]);

    if (!dayKpi.data || dayKpi.coverage.observedHours === 0) {
      return insufficientInsightResponse(
        ctx,
        'Chưa có dữ liệu thanh toán cho ngày đã chọn.',
        dayKpi.limitations,
        {
          observedHours: dayKpi.coverage.observedHours,
          expectedHours: dayKpi.coverage.expectedHours,
        },
      );
    }

    const observedPrev = (prevKpi?.data?.series ?? []).filter((b) => b.observedHours > 0);
    if (observedPrev.length === 0) {
      return insufficientInsightResponse(
        ctx,
        'Chưa đủ dữ liệu của 7 ngày trước đó để đối chiếu.',
        dayKpi.limitations,
        {
          observedHours: dayKpi.coverage.observedHours,
          expectedHours: dayKpi.coverage.expectedHours,
        },
      );
    }

    const prevValues = observedPrev.map((b) => b.paymentValue);
    const prevMean = prevValues.reduce((sum, v) => sum + v, 0) / prevValues.length;
    const prevMax = Math.max(...prevValues);
    const totals = toKpiTotals(dayKpi.data.totals);

    if (!(totals.paymentValue >= prevMax && totals.paymentValue > 0) && prevMean <= 0) {
      return insufficientInsightResponse(
        ctx,
        'Chưa đủ dữ liệu của 7 ngày trước đó để đối chiếu.',
        dayKpi.limitations,
        {
          observedHours: dayKpi.coverage.observedHours,
          expectedHours: dayKpi.coverage.expectedHours,
        },
      );
    }

    const insight = buildRecentDayInsight({
      targetDate,
      isReferenceDate: targetDate === ctx.snapshot.referenceLocalDate,
      artifactVersion: ctx.snapshot.version,
      paymentValue: totals.paymentValue,
      prevMean,
      prevMax,
    });

    const data: LedgerInsightData = {
      kind: 'recent_day',
      label: `Doanh thu ngày ${formatShortDate(targetDate)}`,
      totals,
      targetDate,
      window: { startLocalDate: targetDate, endLocalDateExclusive: addDays(targetDate, 1) },
      sameWeekday: null,
      insight,
    };

    return jsonOk({
      status: dayKpi.status,
      dataAsOf: ctx.snapshot.dataAsOf,
      artifactVersion: ctx.snapshot.version,
      coverage: {
        observedHours: dayKpi.coverage.observedHours,
        expectedHours: dayKpi.coverage.expectedHours,
      },
      limitations: dedupLimitations([dayKpi.limitations]),
      errorCode: null,
      requestId: ctx.requestId,
      data,
    });
  }

  if (kind === 'week') {
    if (!startDate || !isLocalDate(startDate) || isoWeekday(startDate) !== 1) {
      throw new ApiHttpError(
        400,
        'INVALID_INPUT',
        'Ngày startDate của tuần phải là ngày Thứ Hai hợp lệ.',
      );
    }

    const endDateExclusive = addDays(startDate, 7);
    const clip = clipToSnapshot(startDate, endDateExclusive, snap);
    if (clip.empty) {
      throw new ApiHttpError(400, 'INVALID_INPUT', 'Tuần được chọn nằm ngoài phạm vi dữ liệu.');
    }

    const prevStart = addDays(startDate, -7);
    const prevEndEx = startDate;
    const prevClip = clipToSnapshot(prevStart, prevEndEx, snap);

    const [currKpi, prevKpi] = await Promise.all([
      getKpis(
        ctx,
        {
          startDate: clip.effectiveStart,
          endDateExclusive: clip.effectiveEndExclusive,
          groupBy: 'none',
          compareWith: 'none',
          hourStart: null,
          hourEndExclusive: null,
        },
        { hourly: deps.hourly, merchant },
      ),
      prevClip.empty
        ? Promise.resolve(null)
        : getKpis(
            ctx,
            {
              startDate: prevClip.effectiveStart,
              endDateExclusive: prevClip.effectiveEndExclusive,
              groupBy: 'none',
              compareWith: 'none',
              hourStart: null,
              hourEndExclusive: null,
            },
            { hourly: deps.hourly, merchant },
          ),
    ]);

    if (!currKpi.data || currKpi.coverage.observedHours === 0) {
      return insufficientInsightResponse(
        ctx,
        'Chưa có dữ liệu thanh toán cho tuần đã chọn.',
        currKpi.limitations,
        {
          observedHours: currKpi.coverage.observedHours,
          expectedHours: currKpi.coverage.expectedHours,
        },
      );
    }

    const rangeLabel = formatWeekRangeLabel(startDate, endDateExclusive);
    const totals = toKpiTotals(currKpi.data.totals);
    const prev =
      prevKpi && prevKpi.data && prevKpi.coverage.observedHours > 0
        ? {
            rangeLabel: formatWeekRangeLabel(prevStart, prevEndEx),
            paymentValue: prevKpi.data.totals.paymentValue,
            partial: prevClip.clipped,
          }
        : null;

    const window = {
      startLocalDate: clip.effectiveStart,
      endLocalDateExclusive: clip.effectiveEndExclusive,
    };

    const insight = buildWeekInsight({
      startDate,
      rangeLabel,
      window,
      paymentValue: totals.paymentValue,
      partial: clip.clipped,
      isNewestComplete: startDate === getNewestCompleteWeekKey(ctx.snapshot),
      prev,
      artifactVersion: ctx.snapshot.version,
    });

    const data: LedgerInsightData = {
      kind: 'week',
      label: `Doanh thu tuần ${rangeLabel}`,
      totals,
      targetDate: null,
      window,
      sameWeekday: null,
      insight,
    };

    return jsonOk({
      status: currKpi.status,
      dataAsOf: ctx.snapshot.dataAsOf,
      artifactVersion: ctx.snapshot.version,
      coverage: {
        observedHours: currKpi.coverage.observedHours,
        expectedHours: currKpi.coverage.expectedHours,
      },
      limitations: dedupLimitations([currKpi.limitations]),
      errorCode: null,
      requestId: ctx.requestId,
      data,
    });
  }

  // kind === 'month'
  if (!month) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Thiếu tham số month (YYYY-MM).');
  }
  const year = Number(month.slice(0, 4));
  const monthNum = Number(month.slice(5, 7));
  if (!Number.isInteger(monthNum) || monthNum < 1 || monthNum > 12) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Tháng month không hợp lệ.');
  }

  const cal = calendarMonthRange(year, monthNum);
  const clip = clipToSnapshot(cal.startLocalDate, cal.endLocalDateExclusive, snap);
  if (clip.empty) {
    throw new ApiHttpError(400, 'INVALID_INPUT', 'Tháng được chọn nằm ngoài phạm vi dữ liệu.');
  }

  const prevYm = addMonths(year, monthNum, -1);
  const prevCal = calendarMonthRange(prevYm.year, prevYm.month);
  const prevClip = clipToSnapshot(prevCal.startLocalDate, prevCal.endLocalDateExclusive, snap);

  const [currKpi, prevKpi] = await Promise.all([
    getKpis(
      ctx,
      {
        startDate: clip.effectiveStart,
        endDateExclusive: clip.effectiveEndExclusive,
        groupBy: 'none',
        compareWith: 'none',
        hourStart: null,
        hourEndExclusive: null,
      },
      { hourly: deps.hourly, merchant },
    ),
    prevClip.empty
      ? Promise.resolve(null)
      : getKpis(
          ctx,
          {
            startDate: prevClip.effectiveStart,
            endDateExclusive: prevClip.effectiveEndExclusive,
            groupBy: 'none',
            compareWith: 'none',
            hourStart: null,
            hourEndExclusive: null,
          },
          { hourly: deps.hourly, merchant },
        ),
  ]);

  if (!currKpi.data || currKpi.coverage.observedHours === 0) {
    return insufficientInsightResponse(
      ctx,
      'Chưa có dữ liệu thanh toán cho tháng đã chọn.',
      currKpi.limitations,
      {
        observedHours: currKpi.coverage.observedHours,
        expectedHours: currKpi.coverage.expectedHours,
      },
    );
  }

  const totals = toKpiTotals(currKpi.data.totals);
  const prev =
    prevKpi && prevKpi.data && prevKpi.coverage.observedHours > 0
      ? {
          monthKey: prevCal.monthKey,
          paymentValue: prevKpi.data.totals.paymentValue,
          partial: prevClip.clipped,
        }
      : null;

  const window = {
    startLocalDate: clip.effectiveStart,
    endLocalDateExclusive: clip.effectiveEndExclusive,
  };

  const insight = buildMonthInsight({
    monthKey: cal.monthKey,
    window,
    paymentValue: totals.paymentValue,
    partial: clip.clipped,
    isNewestComplete: cal.monthKey === getNewestCompleteMonthKey(ctx.snapshot),
    prev,
    artifactVersion: ctx.snapshot.version,
  });

  const data: LedgerInsightData = {
    kind: 'month',
    label: `Doanh thu ${cal.monthLabel}`,
    totals,
    targetDate: null,
    window,
    sameWeekday: null,
    insight,
  };

  return jsonOk({
    status: currKpi.status,
    dataAsOf: ctx.snapshot.dataAsOf,
    artifactVersion: ctx.snapshot.version,
    coverage: {
      observedHours: currKpi.coverage.observedHours,
      expectedHours: currKpi.coverage.expectedHours,
    },
    limitations: dedupLimitations([currKpi.limitations]),
    errorCode: null,
    requestId: ctx.requestId,
    data,
  });
}
