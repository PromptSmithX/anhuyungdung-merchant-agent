import type { SnapshotInfo } from './context';
import { addDays, startOfMonth, startOfWeek } from './dates';

export function getPeriodPresets(snapshot: SnapshotInfo) {
  const ref = snapshot.referenceLocalDate;
  const end = addDays(ref, 1);
  const week = startOfWeek(ref);
  const month = startOfMonth(ref);
  const period = (label: string, startLocalDate: string, endLocalDateExclusive: string) => ({
    label,
    startLocalDate,
    endLocalDateExclusive,
  });
  return {
    today: period('Hôm nay', ref, end),
    yesterday: period('Hôm qua', addDays(ref, -1), ref),
    this_week: period('Tuần này', week, end),
    last_week: period('Tuần trước', addDays(week, -7), week),
    this_month: period('Tháng này', month, end),
    last_month: period('Tháng trước', startOfMonth(addDays(month, -1)), month),
    last_7_days: period('7 ngày gần đây', addDays(end, -7), end),
    last_30_days: period('30 ngày gần đây', addDays(end, -30), end),
  };
}
export function clipToSnapshot(start: string, endEx: string, snapshot: SnapshotInfo) {
  const effectiveStart = start > snapshot.startLocalDate ? start : snapshot.startLocalDate;
  const effectiveEndExclusive =
    endEx < snapshot.endLocalDateExclusive ? endEx : snapshot.endLocalDateExclusive;
  return {
    effectiveStart,
    effectiveEndExclusive,
    clipped: effectiveStart !== start || effectiveEndExclusive !== endEx,
    empty: effectiveStart >= effectiveEndExclusive,
  };
}
