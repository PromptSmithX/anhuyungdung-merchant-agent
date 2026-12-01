import { daysBetween } from '../domain/dates';
import { safeDiv } from '../domain/metrics';
import type { KpiCoverage, KpiData } from './payment-analytics';

/** Average observed transactions per calendar day as an explicit purchase proxy. */
export function deriveSlotBaseline(
  data: KpiData,
  coverage: KpiCoverage,
): { q0: number; A: number; slotLabel: string } | null {
  // Missing hours cannot be treated as zero transactions in the representative slot.
  if (coverage.expectedHours <= 0 || coverage.missingHours !== 0 || coverage.clipped) return null;
  const days = daysBetween(data.effectiveWindow.startLocalDate, data.effectiveWindow.endLocalDateExclusive);
  const q0 = safeDiv(data.totals.transactionCount, days);
  const A = data.totals.averagePaymentValue;
  if (q0 === null || A === null || A <= 0) return null;
  return {
    q0,
    A,
    slotLabel: `${data.hourScope.hourStart}:00–${data.hourScope.hourEndExclusive}:00`,
  };
}

/** Convert a daily slot average into a trial-period purchase proxy. */
export function trialSlotBaseline(dailyCount: number, durationDays: number, slotLabel: string): {
  q0: number; rationale: string;
} {
  return {
    q0: dailyCount * durationDays,
    rationale: `Ước tính từ trung bình ${dailyCount} giao dịch/ngày trong khung ${slotLabel} × ` +
      `${durationDays} ngày; giả định mỗi giao dịch là một lượt mua.`,
  };
}
