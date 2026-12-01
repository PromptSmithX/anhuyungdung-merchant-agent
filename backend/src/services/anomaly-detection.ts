import type { RequestContext, ServiceResult, ResultStatus } from '../domain/context';
import type { HourlyRepo, MerchantProfile } from '../domain/ports';
import { addDays, isLocalDate, isoWeekday } from '../domain/dates';
import { assertFiniteDeep, median, safeDiv } from '../domain/metrics';
export const ANOMALY_SERVICE_VERSION = 'anomaly-1.0.0';
export interface AnomalyInput {
  targetDate: string;
  metric: 'payment_value' | 'transaction_count';
  lookbackWeeks: number | null;
  hourEndExclusive: number | null;
}
export interface AnomalyCoverage {
  expectedHours: number;
  observedHours: number;
  baselineCandidates: number;
  baselineObserved: number;
}
export interface AnomalyData {
  targetDate: string;
  weekday: number;
  metric: AnomalyInput['metric'];
  hourScope: { hourStart: number; hourEndExclusive: number };
  observed: number;
  baselineMedian: number;
  mad: number;
  zScore: number | null;
  threshold: number;
  isAnomaly: boolean;
  direction: 'up' | 'down' | 'none';
  absoluteDifference: number;
  relativeDifference: number | null;
  baselineDates: { date: string; value: number }[];
  excludedDates: { date: string; reason: string }[];
  contributingHours: {
    hour: number;
    label: string;
    observed: number;
    baselineMedian: number;
    difference: number;
    shareOfTotalDifference: number | null;
  }[];
}
export async function detectAnomaly(
  ctx: RequestContext,
  input: AnomalyInput,
  deps: { hourly: HourlyRepo; merchant: MerchantProfile },
): Promise<ServiceResult<AnomalyData, AnomalyCoverage>> {
  const coverage: AnomalyCoverage = {
    expectedHours: 0,
    observedHours: 0,
    baselineCandidates: 0,
    baselineObserved: 0,
  };
  const finish = (
    status: ResultStatus,
    data: AnomalyData | null,
    errorCode: string | null,
    limitations: string[],
  ): ServiceResult<AnomalyData, AnomalyCoverage> => {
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
  const weeks = input?.lookbackWeeks ?? 8;
  if (
    !input ||
    !isLocalDate(input.targetDate) ||
    !['payment_value', 'transaction_count'].includes(input.metric) ||
    !Number.isInteger(weeks) ||
    weeks < 4 ||
    weeks > 12 ||
    (input.hourEndExclusive !== null &&
      (!Number.isInteger(input.hourEndExclusive) ||
        input.hourEndExclusive < 1 ||
        input.hourEndExclusive > 24)) ||
    Math.min(deps.merchant.closingHour, input.hourEndExclusive ?? 24) <= deps.merchant.openingHour
  )
    return finish('error', null, 'INVALID_INPUT', ['Ngày, chỉ số hoặc khoảng giờ không hợp lệ.']);
  const start = deps.merchant.openingHour;
  const end = Math.min(
    deps.merchant.closingHour,
    input.hourEndExclusive ?? deps.merchant.closingHour,
  );
  const hours = Array.from({ length: end - start }, (_, i) => start + i);
  coverage.expectedHours = hours.length;
  if (
    input.targetDate < ctx.snapshot.startLocalDate ||
    input.targetDate >= ctx.snapshot.endLocalDateExclusive
  )
    return finish('insufficient_data', null, 'TARGET_NOT_OBSERVED', [
      'Ngày cần kiểm tra nằm ngoài dữ liệu hiện có.',
    ]);
  try {
    const first = addDays(input.targetDate, -7 * weeks);
    const rows = await deps.hourly.getHourly({
      merchantId: ctx.merchantId,
      artifactVersion: ctx.snapshot.version,
      startLocalDate: first < ctx.snapshot.startLocalDate ? ctx.snapshot.startLocalDate : first,
      endLocalDateExclusive: addDays(input.targetDate, 1),
      hourStart: start,
      hourEndExclusive: end,
    });
    const map = new Map(rows.map((r) => [`${r.localDate}/${r.localHour}`, r]));
    const val = (d: string, h: number) => {
      const r = map.get(`${d}/${h}`);
      return r ? (input.metric === 'payment_value' ? r.paymentValue : r.transactionCount) : null;
    };
    const complete = (d: string) => hours.every((h) => val(d, h) !== null);
    coverage.observedHours = hours.filter((h) => val(input.targetDate, h) !== null).length;
    if (!complete(input.targetDate))
      return finish('insufficient_data', null, 'TARGET_NOT_OBSERVED', [
        'Ngày cần kiểm tra thiếu dữ liệu trong khoảng giờ đã chọn.',
      ]);
    // ?6.2: baseline dates must be complete and precede the target by whole weeks.
    function selectBaselineDates() {
      const baselineDates: { date: string; value: number }[] = [];
      const excludedDates: { date: string; reason: string }[] = [];
      for (let k = 1; k <= weeks; k++) {
        const date = addDays(input.targetDate, -7 * k);
        coverage.baselineCandidates++;
        if (date < ctx.snapshot.startLocalDate || date >= ctx.snapshot.endLocalDateExclusive)
          excludedDates.push({ date, reason: 'Ngoài phạm vi dữ liệu.' });
        else if (!complete(date)) excludedDates.push({ date, reason: 'Thiếu dữ liệu giờ.' });
        else baselineDates.push({ date, value: hours.reduce((s, h) => s + val(date, h)!, 0) });
      }
      return { baselineDates, excludedDates };
    }
    const { baselineDates, excludedDates } = selectBaselineDates();
    coverage.baselineObserved = baselineDates.length;
    if (baselineDates.length < 6)
      return finish('insufficient_data', null, 'INSUFFICIENT_BASELINE', [
        `Chỉ có ${baselineDates.length} ngày cùng thứ đủ dữ liệu; cần ít nhất 6 ngày.`,
        ...excludedDates.map((e) => `${e.date}: ${e.reason}`),
      ]);
    const observed = hours.reduce((s, h) => s + val(input.targetDate, h)!, 0);
    const base = median(baselineDates.map((d) => d.value))!;
    const mad = median(baselineDates.map((d) => Math.abs(d.value - base)))!;
    const diff = observed - base;
    const z = mad === 0 ? null : (0.6745 * diff) / mad;
    const direction = diff > 0 ? 'up' : diff < 0 ? 'down' : 'none';
    function contributingHours(): AnomalyData['contributingHours'] {
      return hours
        .map((hour) => {
          const observedHour = val(input.targetDate, hour)!;
          const baselineMedian = median(baselineDates.map((d) => val(d.date, hour)!))!;
          const difference = observedHour - baselineMedian;
          return {
            hour,
            label: `${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`,
            observed: observedHour,
            baselineMedian,
            difference,
            shareOfTotalDifference: safeDiv(difference, diff),
          };
        })
        .filter((h) => h.difference * diff > 0)
        .sort((a, b) => Math.abs(b.difference) - Math.abs(a.difference) || a.hour - b.hour)
        .slice(0, 3);
    }
    const data: AnomalyData = {
      targetDate: input.targetDate,
      weekday: isoWeekday(input.targetDate),
      metric: input.metric,
      hourScope: { hourStart: start, hourEndExclusive: end },
      observed,
      baselineMedian: base,
      mad,
      zScore: z,
      threshold: 3.5,
      isAnomaly: z !== null && Math.abs(z) >= 3.5,
      direction,
      absoluteDifference: diff,
      relativeDifference: base === 0 ? null : safeDiv(diff, base),
      baselineDates,
      excludedDates,
      contributingHours: contributingHours(),
    };
    const limitations = ['Kết quả chỉ đánh dấu mức độ khác biệt, không xác định nguyên nhân.'];
    if (mad === 0 && diff !== 0)
      limitations.push('Các ngày đối chiếu có giá trị không đổi nên chỉ mô tả chênh lệch.');
    if (base === 0) limitations.push('Không tính tỷ lệ chênh lệch vì mức đối chiếu bằng 0.');
    return finish(
      mad === 0 && diff !== 0 ? 'partial' : 'success',
      data,
      mad === 0 && diff !== 0 ? 'BASELINE_CONSTANT' : null,
      limitations,
    );
  } catch {
    return finish('error', null, 'DATA_ACCESS_ERROR', ['Không thể truy cập dữ liệu thanh toán.']);
  }
}
