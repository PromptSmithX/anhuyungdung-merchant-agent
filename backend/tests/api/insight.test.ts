import { describe, expect, it } from 'vitest';
import {
  buildGoldenHourInsight,
  buildMonthInsight,
  buildRecentDayInsight,
  buildSameWeekdayInsight,
  buildWeekInsight,
} from '../../src/api/insight';
import { InsightSchema } from '../../src/api/dto';
import type { AnomalyData } from '../../src/services/anomaly-detection';

const baseAnomaly: AnomalyData = {
  targetDate: '2026-11-30',
  weekday: 1,
  metric: 'payment_value',
  hourScope: { hourStart: 6, hourEndExclusive: 21 },
  observed: 8793000,
  baselineMedian: 8137000,
  mad: 300000,
  zScore: 1.47,
  threshold: 3.5,
  isAnomaly: false,
  direction: 'none',
  absoluteDifference: 656000,
  relativeDifference: 656000 / 8137000,
  baselineDates: [],
  excludedDates: [],
  contributingHours: [],
};

describe('insight template', () => {
  it('builds positive wording when relativeDifference >= 0 and never uses "trung bình"', () => {
    const insight = buildSameWeekdayInsight({
      source: 'overview',
      targetDate: '2026-11-30',
      artifactVersion: 'snap-2026-11-30-v1',
      anomaly: baseAnomaly,
    });
    expect(InsightSchema.parse(insight)).toBeTruthy();
    expect(insight.tone).toBe('positive');
    expect(insight.ctaLabel).toBe('Khám phá cùng Moni');
    const text = insight.segments.map((s) => s.text).join('');
    expect(text).toContain('Thứ Hai');
    expect(text).toContain('30/11');
    expect(text).toContain('8.793.000đ');
    expect(text).toContain('8,1%');
    expect(text).toContain('trung vị');
    expect(text.toLowerCase()).not.toContain('trung bình');
  });

  it('builds constructive wording when relativeDifference < 0 without fake congratulation', () => {
    const insight = buildSameWeekdayInsight({
      source: 'ledger_chart',
      targetDate: '2026-11-29',
      artifactVersion: 'snap-2026-11-30-v1',
      anomaly: {
        ...baseAnomaly,
        targetDate: '2026-11-29',
        weekday: 7,
        observed: 5119000,
        baselineMedian: 10800000,
        absoluteDifference: -5681000,
        relativeDifference: -5681000 / 10800000,
        direction: 'down',
        isAnomaly: true,
      },
    });
    expect(InsightSchema.parse(insight)).toBeTruthy();
    expect(insight.tone).toBe('constructive');
    expect(insight.ctaLabel).toBe('Phân tích chi tiết ngày 29/11');
    const text = insight.segments.map((s) => s.text).join('');
    expect(text).toContain('Chủ Nhật');
    expect(text).toContain('29/11');
    expect(text).toContain('5.119.000đ');
    expect(text).toContain('thấp hơn');
    expect(text).toContain('trung vị');
    expect(text).not.toContain('cao hơn');
    expect(text.toLowerCase()).not.toContain('trung bình');
  });

  it('builds limited wording when there is no baseline', () => {
    const insight = buildSameWeekdayInsight({
      source: 'ledger_chart',
      targetDate: '2026-06-15',
      artifactVersion: 'snap-2026-11-30-v1',
      anomaly: null,
      observedTotals: { paymentValue: 6500000, transactionCount: 52 },
    });
    expect(InsightSchema.parse(insight)).toBeTruthy();
    expect(insight.tone).toBe('limited');
    const text = insight.segments.map((s) => s.text).join('');
    expect(text).toContain('15/06');
    expect(text).toContain('6.500.000đ');
    expect(text).toContain('chưa đủ dữ liệu');
    expect(text.toLowerCase()).not.toContain('trung bình');
  });

  it('builds recent_day peak, up, and down insights with alternating bold segments', () => {
    const peak = buildRecentDayInsight({
      targetDate: '2026-11-28',
      isReferenceDate: false,
      artifactVersion: 'v1',
      paymentValue: 12623000,
      prevMean: 9000000,
      prevMax: 11884000,
    });
    expect(InsightSchema.parse(peak)).toBeTruthy();
    expect(peak.tone).toBe('positive');
    expect(peak.segments.map((s) => s.bold)).toEqual([false, true, false]);
    expect(peak.segments.map((s) => s.text).join('')).toContain(
      'Thật tuyệt! Thứ Bảy 28/11 cửa hàng đạt 12.623.000đ – mức cao nhất trong 7 ngày gần đây.',
    );
    expect(peak.ctaLabel).toBe('Phân tích chi tiết ngày 28/11');

    const refUp = buildRecentDayInsight({
      targetDate: '2026-11-30',
      isReferenceDate: true,
      artifactVersion: 'v1',
      paymentValue: 8793000,
      prevMean: 8575857.14,
      prevMax: 12623000,
    });
    expect(InsightSchema.parse(refUp)).toBeTruthy();
    expect(refUp.tone).toBe('positive');
    expect(refUp.segments.map((s) => s.bold)).toEqual([false, true, false, true, false]);
    expect(refUp.segments.map((s) => s.text).join('')).toContain('cao hơn 2,5%');
    expect(refUp.ctaLabel).toBe('Thử phương án cùng Moni');
    expect(refUp.suggestedQuestion).toBe('Chị nên thử phương án nào để duy trì đà tăng trưởng này?');

    const down = buildRecentDayInsight({
      targetDate: '2026-11-29',
      isReferenceDate: false,
      artifactVersion: 'v1',
      paymentValue: 5119000,
      prevMean: 9542285.71,
      prevMax: 12623000,
    });
    expect(InsightSchema.parse(down)).toBeTruthy();
    expect(down.tone).toBe('constructive');
    expect(down.segments.map((s) => s.text).join('')).toContain('thấp hơn 46,4%');
  });

  it('builds week insights for neutral, up, and down branches', () => {
    const neutral = buildWeekInsight({
      startDate: '2026-11-30',
      rangeLabel: '30/11 – 06/12',
      window: { startLocalDate: '2026-11-30', endLocalDateExclusive: '2026-12-01' },
      paymentValue: 8793000,
      partial: true,
      isNewestComplete: false,
      prev: { rangeLabel: '23/11 – 29/11', paymentValue: 60031000, partial: false },
      artifactVersion: 'v1',
    });
    expect(InsightSchema.parse(neutral)).toBeTruthy();
    expect(neutral.tone).toBe('neutral');
    expect(neutral.segments.map((s) => s.bold)).toEqual([false, true, false]);
    expect(neutral.ctaLabel).toBe('Phân tích tuần 30/11 – 06/12');

    const up = buildWeekInsight({
      startDate: '2026-11-09',
      rangeLabel: '09/11 – 15/11',
      window: { startLocalDate: '2026-11-09', endLocalDateExclusive: '2026-11-16' },
      paymentValue: 68061000,
      partial: false,
      isNewestComplete: false,
      prev: { rangeLabel: '02/11 – 08/11', paymentValue: 59499000, partial: false },
      artifactVersion: 'v1',
    });
    expect(up.tone).toBe('positive');
    expect(up.segments.map((s) => s.text).join('')).toContain('tăng 14,4% so với tuần 02/11 – 08/11 (59.499.000đ)');

    const down = buildWeekInsight({
      startDate: '2026-11-23',
      rangeLabel: '23/11 – 29/11',
      window: { startLocalDate: '2026-11-23', endLocalDateExclusive: '2026-11-30' },
      paymentValue: 60031000,
      partial: false,
      isNewestComplete: true,
      prev: { rangeLabel: '16/11 – 22/11', paymentValue: 63505000, partial: false },
      artifactVersion: 'v1',
    });
    expect(down.tone).toBe('constructive');
    expect(down.ctaLabel).toBe('Thử phương án cho tuần tới');
    expect(down.suggestedQuestion).toBe('Tổng hợp tình hình kinh doanh tuần trước giúp chị nhé!');
    expect(down.segments.map((s) => s.text).join('')).toContain('giảm 5,5%');
  });

  it('builds month insights for neutral, up, and down branches', () => {
    const neutralPrevPartial = buildMonthInsight({
      monthKey: '2026-07',
      window: { startLocalDate: '2026-07-01', endLocalDateExclusive: '2026-08-01' },
      paymentValue: 258912000,
      partial: false,
      isNewestComplete: false,
      prev: { monthKey: '2026-06', paymentValue: 231480000, partial: true },
      artifactVersion: 'v1',
    });
    expect(InsightSchema.parse(neutralPrevPartial)).toBeTruthy();
    expect(neutralPrevPartial.tone).toBe('neutral');
    expect(neutralPrevPartial.ctaLabel).toBe('Phân tích chi tiết tháng 7');

    const up = buildMonthInsight({
      monthKey: '2026-08',
      window: { startLocalDate: '2026-08-01', endLocalDateExclusive: '2026-09-01' },
      paymentValue: 276938000,
      partial: false,
      isNewestComplete: false,
      prev: { monthKey: '2026-07', paymentValue: 258912000, partial: false },
      artifactVersion: 'v1',
    });
    expect(up.tone).toBe('positive');
    expect(up.segments.map((s) => s.text).join('')).toContain('tăng 7,0% so với tháng 7 (258.912.000đ)');

    const downNewest = buildMonthInsight({
      monthKey: '2026-11',
      window: { startLocalDate: '2026-11-01', endLocalDateExclusive: '2026-12-01' },
      paymentValue: 270883000,
      partial: false,
      isNewestComplete: true,
      prev: { monthKey: '2026-10', paymentValue: 289190000, partial: false },
      artifactVersion: 'v1',
    });
    expect(downNewest.tone).toBe('constructive');
    expect(downNewest.ctaLabel).toBe('Khám phá phương án cho tháng tới');
    expect(downNewest.suggestedQuestion).toBe('Phân tích kết quả kinh doanh tháng 11 giúp chị nhé!');
  });

  it('builds golden_hour overview insight with entryContext hour range', () => {
    const insight = buildGoldenHourInsight({
      date: '2026-11-30',
      hourStart: 9,
      hourEndExclusive: 12,
      label: '9h–12h',
      growthRate: 0.2503,
      artifactVersion: 'v1',
    });
    expect(InsightSchema.parse(insight)).toBeTruthy();
    expect(insight.insightKey).toBe('golden_hour:overview:2026-11-30:v1');
    expect(insight.tone).toBe('positive');
    expect(insight.segments.map((s) => s.bold)).toEqual([false, true, false, true, false]);
    expect(insight.segments.map((s) => s.text).join('')).toContain('9h–12h tăng 25,0% so với hôm qua');
    expect(insight.entryContext).toEqual({
      source: 'overview',
      targetDate: '2026-11-30',
      hourStart: 9,
      hourEndExclusive: 12,
      artifactVersion: 'v1',
    });
  });
});
