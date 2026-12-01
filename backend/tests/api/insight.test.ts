import { describe, expect, it } from 'vitest';
import { buildSameWeekdayInsight } from '../../src/api/insight';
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
});
