import { formatNumber } from '@/lib/format';

/** Gộp giờ liền kề thành khoảng: [10,11,16,17,18] -> ["10h–12h", "16h–19h"]. */
export function formatHourRanges(hours: number[]): string[] {
  const sorted = [...hours].sort((a, b) => a - b);
  const ranges: string[] = [];
  let start: number | null = null;
  let prev: number | null = null;
  const flush = () => {
    if (start === null || prev === null) return;
    ranges.push(
      start === prev ? `${formatNumber(start)}h` : `${formatNumber(start)}h–${formatNumber(prev + 1)}h`
    );
  };
  for (const h of sorted) {
    if (prev !== null && h === prev + 1) {
      prev = h;
    } else {
      flush();
      start = h;
      prev = h;
    }
  }
  flush();
  return ranges;
}
