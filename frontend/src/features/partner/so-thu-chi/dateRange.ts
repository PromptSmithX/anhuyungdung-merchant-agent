import { parseDate } from '@/lib/format';

/**
 * Format YYYY-MM-DD as dd/MM without timezone shift.
 */
export function formatDdMm(localDate: string): string {
  const d = parseDate(localDate);
  if (Number.isNaN(d.getTime())) return localDate;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `${day}/${month}`;
}

/**
 * Add calendar days to a local YYYY-MM-DD string.
 */
export function addLocalDays(localDate: string, deltaDays: number): string {
  const d = parseDate(localDate);
  const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + deltaDays);
  const y = next.getFullYear();
  const m = String(next.getMonth() + 1).padStart(2, '0');
  const day = String(next.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/**
 * Calendar day count between start (inclusive) and endExclusive (exclusive).
 */
export function diffLocalDays(startLocalDate: string, endLocalDateExclusive: string): number {
  const start = parseDate(startLocalDate);
  const end = parseDate(endLocalDateExclusive);
  const utcStart = Date.UTC(start.getFullYear(), start.getMonth(), start.getDate());
  const utcEnd = Date.UTC(end.getFullYear(), end.getMonth(), end.getDate());
  return Math.round((utcEnd - utcStart) / 86_400_000);
}
