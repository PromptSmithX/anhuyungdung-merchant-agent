import type { RequestContext, ResultStatus, SnapshotInfo } from '../domain/context';
import { addDays, daysBetween, isoWeekday, startOfWeek } from '../domain/dates';
import { safeDiv } from '../domain/metrics';
import { clipToSnapshot } from '../domain/periods';
import type { CustomerStatsRepo, HourlyRepo, MerchantProfile } from '../domain/ports';
import { getCustomersAtRisk } from '../services/customer-analytics';
import { getKpis } from '../services/payment-analytics';
import type {
  CustomerAttention,
  GoldenHour,
  LedgerDayBar,
  LedgerMonthBar,
  LedgerWeekBar,
} from './dto';
import { formatShortDate } from './insight';

export interface HourSlot {
  hourStart: number;
  hourEndExclusive: number;
}

const CUSTOMER_ATTENTION_RULE =
  'Người thanh toán có khoảng cách từ lần thanh toán gần nhất lớn hơn 2 lần chu kỳ thanh toán trung vị của chính họ. Đây không phải xác suất rời bỏ, và người thanh toán chưa chắc là người mua.';

/** Cap snapshot end exclusive at referenceLocalDate + 1 so partial checks hold even in custom snapshots. */
export function effectiveSnapshot(snapshot: SnapshotInfo): SnapshotInfo {
  const refEndExclusive = addDays(snapshot.referenceLocalDate, 1);
  return refEndExclusive < snapshot.endLocalDateExclusive
    ? { ...snapshot, endLocalDateExclusive: refEndExclusive }
    : snapshot;
}

/** Partition [openingHour, closingHour) into 3-hour slots matching the heatmap columns. */
export function buildHourSlots(openingHour: number, closingHour: number): HourSlot[] {
  const slots: HourSlot[] = [];
  for (let h = openingHour; h < closingHour; h += 3) {
    slots.push({ hourStart: h, hourEndExclusive: Math.min(h + 3, closingHour) });
  }
  return slots;
}

export function addMonths(year: number, month: number, delta: number): { year: number; month: number } {
  const zeroBased = year * 12 + (month - 1) + delta;
  return { year: Math.floor(zeroBased / 12), month: (zeroBased % 12) + 1 };
}

export function calendarMonthRange(year: number, month: number) {
  const next = addMonths(year, month, 1);
  const pad2 = (n: number) => String(n).padStart(2, '0');
  return {
    monthKey: `${year}-${pad2(month)}`,
    paddedLabel: `T${pad2(month)}`,
    shortLabel: `T${month}`,
    monthLabel: `tháng ${month}`,
    startLocalDate: `${year}-${pad2(month)}-01`,
    endLocalDateExclusive: `${next.year}-${pad2(next.month)}-01`,
  };
}

/** Format an ISO week axis label ("23–29/11" same-month, "26/10–01/11" cross-month). */
export function formatWeekAxisLabel(startDate: string, endDateExclusive: string): string {
  const inclusiveEnd = addDays(endDateExclusive, -1);
  if (startDate.slice(0, 7) === inclusiveEnd.slice(0, 7)) {
    return `${startDate.slice(8, 10)}–${inclusiveEnd.slice(8, 10)}/${inclusiveEnd.slice(5, 7)}`;
  }
  return `${formatShortDate(startDate)}–${formatShortDate(inclusiveEnd)}`;
}

/** Format an ISO week range label ("23/11 – 29/11") with en dash and spaces. */
export function formatWeekRangeLabel(startDate: string, endDateExclusive: string): string {
  const inclusiveEnd = addDays(endDateExclusive, -1);
  return `${formatShortDate(startDate)} – ${formatShortDate(inclusiveEnd)}`;
}

/** Shared 180-day CustomerAttention builder used by both overview and ledger. */
export async function buildCustomerAttention(
  ctx: RequestContext,
  merchant: MerchantProfile,
  deps: { customers: CustomerStatsRepo; hourly: HourlyRepo },
): Promise<{
  customers: CustomerAttention | null;
  status: ResultStatus;
  limitations: string[];
  identificationCoverage: number | null;
}> {
  const res = await getCustomersAtRisk(
    ctx,
    { limit: 5, sortBy: 'risk_ratio' },
    { customers: deps.customers, hourly: deps.hourly, merchant },
  );
  const customers: CustomerAttention | null = res.data
    ? {
        atRiskCount: res.data.atRiskCount,
        eligibleCount: res.data.eligibleCount,
        identificationCoverage: res.coverage.identificationCoverage,
        identifiedCount: res.coverage.identifiedCount,
        transactionCount: res.coverage.transactionCount,
        windowDays: daysBetween(ctx.snapshot.startLocalDate, ctx.snapshot.endLocalDateExclusive),
        snapshotWindow: res.data.snapshotWindow,
        referencePaymentValue: res.data.referencePaymentValue,
        cohortPaymentValue: res.data.cohortPaymentTotal,
        rule: CUSTOMER_ATTENTION_RULE,
      }
    : null;
  return {
    customers,
    status: res.status,
    limitations: res.limitations,
    identificationCoverage: res.coverage.identificationCoverage,
  };
}

/**
 * Pick the 3-hour slot with the largest positive growthRate vs yesterday among comparable slots
 * (every hour of the slot has a row with transactionCount > 0 on both days) where both values are
 * > 0; break ties by the larger absolute increase (then earlier hourStart).
 */
export function selectGoldenHour(input: {
  date: string;
  comparisonDate: string;
  slots: HourSlot[];
  todayValues: number[];
  yesterdayValues: number[];
  todayObservedHours?: number[];
  yesterdayObservedHours?: number[];
  todayTradingHours?: number[];
  yesterdayTradingHours?: number[];
}): GoldenHour | null {
  const {
    date,
    comparisonDate,
    slots,
    todayValues,
    yesterdayValues,
    todayObservedHours,
    yesterdayObservedHours,
    todayTradingHours,
    yesterdayTradingHours,
  } = input;
  let bestIdx = -1;
  let bestGrowth = 0;
  let bestDiff = 0;

  for (let i = 0; i < slots.length; i++) {
    const slot = slots[i]!;
    const slotLength = slot.hourEndExclusive - slot.hourStart;
    if (slotLength <= 0) continue;
    const todayCov = todayObservedHours ? (todayObservedHours[i] ?? 0) : slotLength;
    const prevCov = yesterdayObservedHours ? (yesterdayObservedHours[i] ?? 0) : slotLength;
    if (todayCov !== slotLength || prevCov !== slotLength) continue;
    const todayTrading = todayTradingHours ? (todayTradingHours[i] ?? 0) : slotLength;
    const prevTrading = yesterdayTradingHours ? (yesterdayTradingHours[i] ?? 0) : slotLength;
    if (todayTrading !== slotLength || prevTrading !== slotLength) continue;

    const todayVal = todayValues[i] ?? 0;
    const prevVal = yesterdayValues[i] ?? 0;
    if (todayVal <= 0 || prevVal <= 0) continue;
    const diff = todayVal - prevVal;
    if (diff <= 0) continue;
    const growth = diff / prevVal;
    if (
      bestIdx === -1 ||
      growth > bestGrowth ||
      (growth === bestGrowth && diff > bestDiff)
    ) {
      bestIdx = i;
      bestGrowth = growth;
      bestDiff = diff;
    }
  }

  if (bestIdx === -1) return null;

  const bestSlot = slots[bestIdx]!;
  return {
    date,
    comparisonDate,
    comparisonLabel: 'so với hôm qua',
    hourStart: bestSlot.hourStart,
    hourEndExclusive: bestSlot.hourEndExclusive,
    label: `${bestSlot.hourStart}h–${bestSlot.hourEndExclusive}h`,
    paymentValue: todayValues[bestIdx]!,
    previousPaymentValue: yesterdayValues[bestIdx]!,
    growthRate: safeDiv(bestDiff, yesterdayValues[bestIdx]!),
    buckets: slots.slice(0, 8).map((s, idx) => ({
      hourStart: s.hourStart,
      hourEndExclusive: s.hourEndExclusive,
      label: `${s.hourStart}–${s.hourEndExclusive}h`,
      paymentValue: todayValues[idx] ?? 0,
      highlight: idx === bestIdx,
    })),
  };
}

function countTradingHours(hourTxMap: Map<number, number>): number {
  let count = 0;
  for (const tx of hourTxMap.values()) {
    if (tx > 0) count++;
  }
  return count;
}

/** Compute today's golden-hour comparison vs yesterday across opening-hour 3h slots. */
export async function buildGoldenHour(
  ctx: RequestContext,
  merchant: MerchantProfile,
  hourly: HourlyRepo,
): Promise<GoldenHour | null> {
  const ref = ctx.snapshot.referenceLocalDate;
  const comparisonDate = addDays(ref, -1);
  if (comparisonDate < ctx.snapshot.startLocalDate) {
    return null;
  }

  const slots = buildHourSlots(merchant.openingHour, merchant.closingHour);
  if (slots.length === 0) return null;

  const rows = await hourly.getHourly({
    merchantId: ctx.merchantId,
    artifactVersion: ctx.snapshot.version,
    startLocalDate: comparisonDate,
    endLocalDateExclusive: addDays(ref, 1),
    hourStart: merchant.openingHour,
    hourEndExclusive: merchant.closingHour,
  });

  const todayValues = new Array<number>(slots.length).fill(0);
  const yesterdayValues = new Array<number>(slots.length).fill(0);
  const todayHourTx = Array.from({ length: slots.length }, () => new Map<number, number>());
  const yesterdayHourTx = Array.from({ length: slots.length }, () => new Map<number, number>());

  for (const r of rows) {
    const idx = Math.floor((r.localHour - merchant.openingHour) / 3);
    if (idx < 0 || idx >= slots.length) continue;
    const slot = slots[idx]!;
    if (r.localHour < slot.hourStart || r.localHour >= slot.hourEndExclusive) continue;
    if (r.localDate === ref) {
      todayValues[idx] = (todayValues[idx] ?? 0) + r.paymentValue;
      todayHourTx[idx]!.set(r.localHour, (todayHourTx[idx]!.get(r.localHour) ?? 0) + r.transactionCount);
    } else if (r.localDate === comparisonDate) {
      yesterdayValues[idx] = (yesterdayValues[idx] ?? 0) + r.paymentValue;
      yesterdayHourTx[idx]!.set(
        r.localHour,
        (yesterdayHourTx[idx]!.get(r.localHour) ?? 0) + r.transactionCount,
      );
    }
  }

  return selectGoldenHour({
    date: ref,
    comparisonDate,
    slots,
    todayValues,
    yesterdayValues,
    todayObservedHours: todayHourTx.map((m) => m.size),
    yesterdayObservedHours: yesterdayHourTx.map((m) => m.size),
    todayTradingHours: todayHourTx.map(countTradingHours),
    yesterdayTradingHours: yesterdayHourTx.map(countTradingHours),
  });
}

/** Build up to 14 daily comparison bars ending at selectedDate, clipped to snapshot start. */
export async function buildRecentDays(
  ctx: RequestContext,
  selectedDate: string,
  merchant: MerchantProfile,
  hourly: HourlyRepo,
): Promise<LedgerDayBar[]> {
  const rawStart = addDays(selectedDate, -13);
  const startDate = rawStart > ctx.snapshot.startLocalDate ? rawStart : ctx.snapshot.startLocalDate;
  const endDateExclusive = addDays(selectedDate, 1);

  const kpi = await getKpis(
    ctx,
    {
      startDate,
      endDateExclusive,
      groupBy: 'day',
      compareWith: 'none',
      hourStart: null,
      hourEndExclusive: null,
    },
    { hourly, merchant },
  );

  return (kpi.data?.series ?? []).map((b) => ({
    date: b.key,
    isoWeekday: isoWeekday(b.key),
    label: formatShortDate(b.key),
    paymentValue: b.paymentValue,
    transactionCount: b.transactionCount,
    observed: b.observedHours > 0,
  }));
}

/** Build up to 7 ISO-week comparison buckets ending with the week of referenceLocalDate. */
export async function buildWeekBuckets(
  ctx: RequestContext,
  merchant: MerchantProfile,
  hourly: HourlyRepo,
): Promise<{ weeks: LedgerWeekBar[]; selectedBucketKey: string | null }> {
  const snap = effectiveSnapshot(ctx.snapshot);
  const refWeekStart = startOfWeek(snap.referenceLocalDate);
  const specs = [-6, -5, -4, -3, -2, -1, 0]
    .map((offset) => {
      const startDate = addDays(refWeekStart, offset * 7);
      const endDateExclusive = addDays(startDate, 7);
      const clip = clipToSnapshot(startDate, endDateExclusive, snap);
      return { startDate, endDateExclusive, clip };
    })
    .filter((s) => !s.clip.empty);

  if (specs.length === 0) {
    return { weeks: [], selectedBucketKey: null };
  }

  const spanStart = specs[0]!.clip.effectiveStart;
  const spanEnd = specs[specs.length - 1]!.clip.effectiveEndExclusive;

  const spanKpi = await getKpis(
    ctx,
    {
      startDate: spanStart,
      endDateExclusive: spanEnd,
      groupBy: 'day',
      compareWith: 'none',
      hourStart: null,
      hourEndExclusive: null,
    },
    { hourly, merchant },
  );

  const dailySeries = spanKpi.data?.series ?? [];

  const weeks: LedgerWeekBar[] = specs.map((s) => {
    let paymentValue = 0;
    let transactionCount = 0;
    for (const d of dailySeries) {
      if (d.key >= s.clip.effectiveStart && d.key < s.clip.effectiveEndExclusive) {
        paymentValue += d.paymentValue;
        transactionCount += d.transactionCount;
      }
    }
    return {
      key: s.startDate,
      startDate: s.startDate,
      endDateExclusive: s.endDateExclusive,
      label: formatWeekAxisLabel(s.startDate, s.endDateExclusive),
      rangeLabel: formatWeekRangeLabel(s.startDate, s.endDateExclusive),
      paymentValue,
      transactionCount,
      partial: s.clip.clipped,
    };
  });

  const selectedBucketKey = [...weeks].reverse().find((w) => !w.partial)?.key ?? null;
  return { weeks, selectedBucketKey };
}

/** Build up to 8 calendar-month comparison buckets ending with the month of referenceLocalDate. */
export async function buildMonthBuckets(
  ctx: RequestContext,
  merchant: MerchantProfile,
  hourly: HourlyRepo,
): Promise<{ months: LedgerMonthBar[]; selectedBucketKey: string | null }> {
  const snap = effectiveSnapshot(ctx.snapshot);
  const refYear = Number(snap.referenceLocalDate.slice(0, 4));
  const refMonth = Number(snap.referenceLocalDate.slice(5, 7));

  const specs = [-7, -6, -5, -4, -3, -2, -1, 0]
    .map((delta) => {
      const { year, month } = addMonths(refYear, refMonth, delta);
      const cal = calendarMonthRange(year, month);
      const clip = clipToSnapshot(cal.startLocalDate, cal.endLocalDateExclusive, snap);
      return { ...cal, clip };
    })
    .filter((s) => !s.clip.empty);

  const kpis = await Promise.all(
    specs.map((s) =>
      getKpis(
        ctx,
        {
          startDate: s.clip.effectiveStart,
          endDateExclusive: s.clip.effectiveEndExclusive,
          groupBy: 'none',
          compareWith: 'none',
          hourStart: null,
          hourEndExclusive: null,
        },
        { hourly, merchant },
      ),
    ),
  );

  const months: LedgerMonthBar[] = specs.map((s, i) => ({
    key: s.monthKey,
    monthKey: s.monthKey,
    label: s.shortLabel,
    monthLabel: s.monthLabel,
    paymentValue: kpis[i]?.data?.totals.paymentValue ?? 0,
    transactionCount: kpis[i]?.data?.totals.transactionCount ?? 0,
    partial: s.clip.clipped,
  }));

  const selectedBucketKey = [...months].reverse().find((m) => !m.partial)?.key ?? null;
  return { months, selectedBucketKey };
}

/** Return the startDate (key) of the newest non-partial ISO week in the snapshot. */
export function getNewestCompleteWeekKey(snapshot: SnapshotInfo): string | null {
  const snap = effectiveSnapshot(snapshot);
  const refWeekStart = startOfWeek(snap.referenceLocalDate);
  for (let offset = 0; offset >= -6; offset--) {
    const startDate = addDays(refWeekStart, offset * 7);
    const clip = clipToSnapshot(startDate, addDays(startDate, 7), snap);
    if (!clip.empty && !clip.clipped) return startDate;
  }
  return null;
}

/** Return the monthKey of the newest non-partial calendar month in the snapshot. */
export function getNewestCompleteMonthKey(snapshot: SnapshotInfo): string | null {
  const snap = effectiveSnapshot(snapshot);
  const refYear = Number(snap.referenceLocalDate.slice(0, 4));
  const refMonth = Number(snap.referenceLocalDate.slice(5, 7));
  for (let delta = 0; delta >= -7; delta--) {
    const { year, month } = addMonths(refYear, refMonth, delta);
    const cal = calendarMonthRange(year, month);
    const clip = clipToSnapshot(cal.startLocalDate, cal.endLocalDateExclusive, snap);
    if (!clip.empty && !clip.clipped) return cal.monthKey;
  }
  return null;
}
