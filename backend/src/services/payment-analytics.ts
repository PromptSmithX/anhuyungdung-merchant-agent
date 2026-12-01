import type { RequestContext, ServiceResult, ResultStatus } from '../domain/context';
import type { HourlyRepo, HourlyRow, MerchantProfile } from '../domain/ports';
import { addDays, daysBetween, enumerateDates, isLocalDate, isoWeekday } from '../domain/dates';
import { assertFiniteDeep, safeDiv } from '../domain/metrics';
import { clipToSnapshot } from '../domain/periods';
export const KPI_SERVICE_VERSION = 'kpi-1.0.0';
export interface KpiInput {
  startDate: string;
  endDateExclusive: string;
  groupBy: 'none' | 'day' | 'hour' | 'weekday' | 'weekday_hour';
  compareWith: 'none' | 'previous_period' | 'same_weekday_previous_week';
  hourStart: number | null;
  hourEndExclusive: number | null;
}
export interface KpiCoverage {
  expectedHours: number;
  observedHours: number;
  missingHours: number;
  missingDates: string[];
  clipped: boolean;
}
type Totals = {
  paymentValue: number;
  transactionCount: number;
  averagePaymentValue: number | null;
  identifiedCount: number;
  identifiedPaymentValue: number;
  observedDays: number;
  avgPaymentValuePerObservedDay: number | null;
  avgTransactionCountPerObservedDay: number | null;
  identificationCoverage: number | null;
};
type Bucket = Totals & {
  key: string;
  label: string;
  observedHours: number;
  expectedHours: number;
  observedDays: number;
  avgPaymentValuePerObservedDay: number | null;
  avgTransactionCountPerObservedDay: number | null;
  startLocalDate?: string;
  endLocalDateExclusive?: string;
  hour?: number;
  isoWeekday?: number;
};
export interface KpiData {
  requestedWindow: { startLocalDate: string; endLocalDateExclusive: string };
  effectiveWindow: { startLocalDate: string; endLocalDateExclusive: string };
  hourScope: { hourStart: number; hourEndExclusive: number };
  currency: 'VND';
  totals: Totals;
  series: Bucket[];
  highlights: { top: Bucket[]; bottom: Bucket[] };
  comparison: {
    kind: KpiInput['compareWith'];
    baselineWindow: { startLocalDate: string; endLocalDateExclusive: string };
    baseline: Totals;
    absoluteDifference: Record<string, number | null>;
    growthRate: Record<string, number | null>;
    comparable: boolean;
    bucketsCompared: number;
    bucketsDropped: number;
  } | null;
}
const totals = (rows: HourlyRow[]): Totals => {
  const p = rows.reduce((s, r) => s + r.paymentValue, 0);
  const c = rows.reduce((s, r) => s + r.transactionCount, 0);
  const observedDays = new Set(rows.map((row) => row.localDate)).size;
  const identifiedCount = rows.reduce((sum, row) => sum + row.identifiedCount, 0);
  return {
    paymentValue: p,
    transactionCount: c,
    averagePaymentValue: safeDiv(p, c),
    identifiedCount,
    observedDays,
    avgPaymentValuePerObservedDay: safeDiv(p, observedDays),
    avgTransactionCountPerObservedDay: safeDiv(c, observedDays),
    identificationCoverage: safeDiv(identifiedCount, c),
    identifiedPaymentValue: rows.reduce((s, r) => s + r.identifiedPaymentValue, 0),
  };
};
const labelDate = (d: string) =>
  `${isoWeekday(d) === 7 ? 'CN' : `T${isoWeekday(d) + 1}`} ${d.slice(8, 10)}/${d.slice(5, 7)}`;
const hourLabel = (h: number) =>
  `${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00`;
function validateKpiInput(input: KpiInput): boolean {
  return !(
    !input ||
    !isLocalDate(input.startDate) ||
    !isLocalDate(input.endDateExclusive) ||
    input.startDate >= input.endDateExclusive ||
    !['none', 'day', 'hour', 'weekday', 'weekday_hour'].includes(input.groupBy) ||
    !['none', 'previous_period', 'same_weekday_previous_week'].includes(input.compareWith) ||
    (input.hourStart !== null &&
      (!Number.isInteger(input.hourStart) || input.hourStart < 0 || input.hourStart > 23)) ||
    (input.hourEndExclusive !== null &&
      (!Number.isInteger(input.hourEndExclusive) ||
        input.hourEndExclusive < 1 ||
        input.hourEndExclusive > 24)) ||
    (input.hourStart ?? 0) >= (input.hourEndExclusive ?? 24)
  );
}

export async function getKpis(
  ctx: RequestContext,
  input: KpiInput,
  deps: { hourly: HourlyRepo; merchant: MerchantProfile },
): Promise<ServiceResult<KpiData, KpiCoverage>> {
  const coverage: KpiCoverage = {
    expectedHours: 0,
    observedHours: 0,
    missingHours: 0,
    missingDates: [],
    clipped: false,
  };
  const finish = (
    status: ResultStatus,
    data: KpiData | null,
    errorCode: string | null,
    limitations: string[] = [],
  ): ServiceResult<KpiData, KpiCoverage> => {
    const r = {
      status,
      data,
      errorCode,
      coverage,
      limitations,
      assumptions: [],
      dataAsOf: ctx.snapshot.dataAsOf,
      artifactVersion: ctx.snapshot.version,
    };
    assertFiniteDeep(r);
    return r;
  };
  if (!validateKpiInput(input)) {
    return finish('error', null, 'INVALID_INPUT', [
      'Kho\u1ea3ng ng\u00e0y ho\u1eb7c gi\u1edd kh\u00f4ng h\u1ee3p l\u1ec7.',
    ]);
  }
  const length = daysBetween(input.startDate, input.endDateExclusive);
  if (length > 180)
    return finish('error', null, 'PERIOD_TOO_LONG', ['Khoảng thời gian tối đa là 180 ngày.']);
  const clip = clipToSnapshot(input.startDate, input.endDateExclusive, ctx.snapshot);
  coverage.clipped = clip.clipped;
  if (clip.empty)
    return finish('insufficient_data', null, 'OUT_OF_SNAPSHOT', [
      'Khoảng ngày nằm ngoài dữ liệu hiện có.',
    ]);
  const start = Math.max(deps.merchant.openingHour, input.hourStart ?? 0);
  const end = Math.min(deps.merchant.closingHour, input.hourEndExclusive ?? 24);
  const dates = enumerateDates(clip.effectiveStart, clip.effectiveEndExclusive);
  const hours = Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i);
  try {
    const rows = await deps.hourly.getHourly({
      merchantId: ctx.merchantId,
      artifactVersion: ctx.snapshot.version,
      startLocalDate: clip.effectiveStart,
      endLocalDateExclusive: clip.effectiveEndExclusive,
      hourStart: start,
      hourEndExclusive: Math.max(start, end),
    });
    const map = new Map(rows.map((r) => [`${r.localDate}/${r.localHour}`, r]));
    coverage.expectedHours = dates.length * hours.length;
    coverage.observedHours = rows.length;
    coverage.missingHours = coverage.expectedHours - coverage.observedHours;
    coverage.missingDates = dates
      .filter((d) => hours.some((h) => !map.has(`${d}/${h}`)))
      .slice(0, 20);
    // ?6.1: only observed rows contribute; missing hours remain coverage gaps.
    function buildSeries(): Bucket[] {
      const series: Bucket[] = [];
      const bucket = (
        key: string,
        label: string,
        ds: string[],
        hs: number[],
        extra: Partial<Bucket> = {},
      ) => {
        const rs = ds.flatMap((d) =>
          hs.flatMap((h) => {
            const r = map.get(`${d}/${h}`);
            return r ? [r] : [];
          }),
        );
        const observedDays = ds.filter((d) => hs.some((h) => map.has(`${d}/${h}`))).length;
        series.push({
          key,
          label,
          ...totals(rs),
          observedHours: rs.length,
          expectedHours: ds.length * hs.length,
          observedDays,
          avgPaymentValuePerObservedDay: safeDiv(totals(rs).paymentValue, observedDays),
          avgTransactionCountPerObservedDay: safeDiv(totals(rs).transactionCount, observedDays),
          ...extra,
        });
      };
      if (input.groupBy === 'day')
        dates.forEach((d) =>
          bucket(d, labelDate(d), [d], hours, {
            startLocalDate: d,
            endLocalDateExclusive: addDays(d, 1),
          }),
        );
      if (input.groupBy === 'hour')
        hours.forEach((h) =>
          bucket(String(h).padStart(2, '0'), hourLabel(h), dates, [h], { hour: h }),
        );
      if (input.groupBy === 'weekday') {
        const labels = ['Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy', 'Chủ nhật'];
        for (let w = 1; w <= 7; w++) {
          bucket(String(w), labels[w - 1]!, dates.filter((d) => isoWeekday(d) === w), hours,
            { isoWeekday: w });
        }
      }
      if (input.groupBy === 'weekday_hour')
        for (let w = 1; w <= 7; w++)
          for (const h of hours)
            bucket(
              `${w}-${String(h).padStart(2, '0')}`,
              `${w === 7 ? 'CN' : `T${w + 1}`} ${hourLabel(h)}`,
              dates.filter((d) => isoWeekday(d) === w),
              [h],
              { isoWeekday: w, hour: h },
            );
      return series;
    }
    const series = buildSeries();
    function computeHighlights(): KpiData['highlights'] {
      const eligible = series.filter((b) => b.observedHours > 0);
      const score = (b: Bucket) =>
        input.groupBy === 'day' ? b.paymentValue : b.avgPaymentValuePerObservedDay!;
      const top = [...eligible]
        .sort((a, b) => score(b) - score(a) || a.key.localeCompare(b.key))
        .slice(0, 3);
      const bottom = [...eligible]
        .sort((a, b) => score(a) - score(b) || a.key.localeCompare(b.key))
        .slice(0, 3);
      return { top, bottom };
    }
    const highlights = computeHighlights();
    const limitations: string[] = [];
    if (clip.clipped)
      limitations.push(
        `Dữ liệu được giới hạn trong khoảng ${clip.effectiveStart} đến trước ${clip.effectiveEndExclusive}.`,
      );
    if (coverage.missingHours)
      limitations.push(`Thiếu dữ liệu của ${coverage.missingHours} giờ trong khoảng đã chọn.`);
    async function buildComparison(): Promise<KpiData['comparison']> {
      let comparison: KpiData['comparison'] = null;
      if (input.compareWith !== 'none') {
        const shift = input.compareWith === 'previous_period' ? -length : -7;
        const bs = addDays(input.startDate, shift);
        const be = addDays(input.endDateExclusive, shift);
        const full =
          bs >= ctx.snapshot.startLocalDate &&
          be <= ctx.snapshot.endLocalDateExclusive &&
          !clip.clipped;
        const bc = clipToSnapshot(bs, be, ctx.snapshot);
        const br = bc.empty
          ? []
          : await deps.hourly.getHourly({
              merchantId: ctx.merchantId,
              artifactVersion: ctx.snapshot.version,
              startLocalDate: bc.effectiveStart,
              endLocalDateExclusive: bc.effectiveEndExclusive,
              hourStart: start,
              hourEndExclusive: Math.max(start, end),
            });
        const bm = new Map(br.map((r) => [`${r.localDate}/${r.localHour}`, r]));
        const cr: HourlyRow[] = [];
        const matched: HourlyRow[] = [];
        let dropped = 0;
        for (const d of dates)
          for (const h of hours) {
            const a = map.get(`${d}/${h}`);
            const b = bm.get(`${addDays(d, shift)}/${h}`);
            if (a && b) {
              cr.push(a);
              matched.push(b);
            } else dropped++;
          }
        // ?6.1: compare only matching date-offset and hour buckets.
        const ct = totals(cr);
        const bt = totals(matched);
        const comparable = full && coverage.expectedHours > 0 &&
          cr.length / coverage.expectedHours >= 0.95;
        const absoluteDifference: Record<string, number | null> = {};
        const growthRate: Record<string, number | null> = {};
        for (const key of [
          'paymentValue',
          'transactionCount',
          'averagePaymentValue',
          'identifiedCount',
          'identifiedPaymentValue',
        ] as const) {
          const a = ct[key];
          const b = bt[key];
          absoluteDifference[key] = cr.length && a !== null && b !== null ? a - b : null;
          growthRate[key] =
            comparable && a !== null && b !== null && b > 0 ? safeDiv(a - b, b) : null;
        }
        if (!comparable || dropped > 0)
          limitations.push(
            `Kỳ so sánh chưa đầy đủ hoặc không cùng tập giờ quan sát; bỏ ${dropped} giờ không ghép được.`,
          );
        if (Object.values(growthRate).some((v) => v === null))
          limitations.push(
            'Không tính tỷ lệ tăng trưởng khi kỳ gốc bằng 0 hoặc không thể so sánh.',
          );
        comparison = {
          kind: input.compareWith,
          baselineWindow: { startLocalDate: bs, endLocalDateExclusive: be },
          baseline: bt,
          absoluteDifference,
          growthRate,
          comparable,
          bucketsCompared: cr.length,
          bucketsDropped: dropped,
        };
      }
      return comparison;
    }
    const comparison = await buildComparison();
    const data: KpiData = {
      requestedWindow: {
        startLocalDate: input.startDate,
        endLocalDateExclusive: input.endDateExclusive,
      },
      effectiveWindow: {
        startLocalDate: clip.effectiveStart,
        endLocalDateExclusive: clip.effectiveEndExclusive,
      },
      hourScope: { hourStart: start, hourEndExclusive: Math.max(start, end) },
      currency: 'VND',
      totals: totals(rows),
      series,
      highlights,
      comparison,
    };
    return finish(
      clip.clipped || coverage.missingHours ? 'partial' : 'success',
      data,
      null,
      limitations,
    );
  } catch {
    return finish('error', null, 'DATA_ACCESS_ERROR', ['Không thể truy cập dữ liệu thanh toán.']);
  }
}
