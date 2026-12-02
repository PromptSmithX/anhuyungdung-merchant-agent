import type { Heatmap, HeatmapCellStateSchema } from '../api/dto';
import type { KpiData } from '../services/payment-analytics';
import type { z } from 'zod';

type HeatmapCellState = z.infer<typeof HeatmapCellStateSchema>;

export interface HourSlot {
  key: string;
  hourStart: number;
  hourEndExclusive: number;
  label: string;
}

export const HEATMAP_ROWS: Heatmap['rows'] = [
  { isoWeekday: 1, label: 'T2' },
  { isoWeekday: 2, label: 'T3' },
  { isoWeekday: 3, label: 'T4' },
  { isoWeekday: 4, label: 'T5' },
  { isoWeekday: 5, label: 'T6' },
  { isoWeekday: 6, label: 'T7' },
  { isoWeekday: 7, label: 'CN' },
];

const pad2 = (n: number): string => String(n).padStart(2, '0');

const round4 = (n: number): number => Math.round(n * 10_000) / 10_000;

/** Splits [openingHour, closingHour) into 3-hour slots matching the dashboard heatmap columns. */
export function buildHourSlots(openingHour: number, closingHour: number): HourSlot[] {
  const slots: HourSlot[] = [];
  for (let h = openingHour; h < closingHour; h += 3) {
    const end = Math.min(h + 3, closingHour);
    slots.push({
      key: `${pad2(h)}-${pad2(end)}`,
      hourStart: h,
      hourEndExclusive: end,
      label: `${pad2(h)}h–${pad2(end)}h`,
    });
  }
  return slots;
}

function resolveHourBounds(data: KpiData): { hourStart: number; hourEndExclusive: number } {
  if (
    data.hourScope &&
    Number.isInteger(data.hourScope.hourStart) &&
    Number.isInteger(data.hourScope.hourEndExclusive)
  ) {
    return data.hourScope;
  }
  let minHour = 24;
  let maxHour = 0;
  for (const bucket of data.series) {
    if (typeof bucket.hour === 'number') {
      if (bucket.hour < minHour) minHour = bucket.hour;
      if (bucket.hour + 1 > maxHour) maxHour = bucket.hour + 1;
    }
  }
  return minHour < maxHour ? { hourStart: minHour, hourEndExclusive: maxHour } : { hourStart: 0, hourEndExclusive: 0 };
}

/** Builds a Heatmap DTO purely from a `weekday_hour` KPI service result. */
export function buildHeatmapFromKpiData(data: KpiData): Heatmap {
  const { hourStart, hourEndExclusive } = resolveHourBounds(data);
  const slots = buildHourSlots(hourStart, hourEndExclusive);
  const columns: Heatmap['columns'] = slots.map((s) => ({
    hourStart: s.hourStart,
    hourEndExclusive: s.hourEndExclusive,
    label: s.label,
  }));

  const byWeekdayHour = new Map<string, KpiData['series'][number]>();
  for (const bucket of data.series) {
    if (typeof bucket.isoWeekday === 'number' && typeof bucket.hour === 'number') {
      byWeekdayHour.set(`${bucket.isoWeekday}/${bucket.hour}`, bucket);
    }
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

  for (const row of HEATMAP_ROWS) {
    for (const col of columns) {
      let observedDays = Infinity;
      let paymentValue = 0;
      let transactionCount = 0;
      let hasAllHours = true;

      for (let h = col.hourStart; h < col.hourEndExclusive; h++) {
        const bucket = byWeekdayHour.get(`${row.isoWeekday}/${h}`);
        if (!bucket || bucket.observedHours <= 0) {
          hasAllHours = false;
          break;
        }
        if (bucket.observedHours < observedDays) observedDays = bucket.observedHours;
        paymentValue += bucket.paymentValue;
        transactionCount += bucket.transactionCount;
      }

      if (!hasAllHours || !Number.isFinite(observedDays) || observedDays <= 0) {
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

  const cells: Heatmap['cells'] = rawCells.map((cell) => {
    let intensity: number | null = null;
    if (cell.state === 'zero') {
      intensity = 0;
    } else if (cell.state === 'observed' && cell.avgPaymentValuePerObservedDay !== null) {
      intensity = maxAvg > 0 ? round4(cell.avgPaymentValuePerObservedDay / maxAvg) : 0;
      if (cell.avgPaymentValuePerObservedDay > peakAvg) {
        peakAvg = cell.avgPaymentValuePerObservedDay;
        peak = { isoWeekday: cell.isoWeekday, hourStart: cell.hourStart };
      }
    }
    return { ...cell, intensity };
  });

  return {
    window: data.effectiveWindow,
    rows: HEATMAP_ROWS,
    columns,
    cells,
    peak,
    valueBasis: 'avg_payment_value_per_observed_day',
  };
}
