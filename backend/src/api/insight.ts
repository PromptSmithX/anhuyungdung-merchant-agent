import { isoWeekday } from '../domain/dates';
import type { AnomalyData } from '../services/anomaly-detection';
import type { Insight } from './dto';

const WEEKDAY_LABELS = [
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
  'Chủ Nhật',
] as const;

export function getWeekdayLabel(localDate: string): string {
  return WEEKDAY_LABELS[isoWeekday(localDate) - 1]!;
}

export function formatShortDate(localDate: string): string {
  return `${localDate.slice(8, 10)}/${localDate.slice(5, 7)}`;
}

export function formatVnd(amount: number): string {
  return `${new Intl.NumberFormat('vi-VN').format(Math.round(amount))}đ`;
}

export function formatPercent(fraction: number): string {
  const formatted = new Intl.NumberFormat('vi-VN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  }).format(Math.abs(fraction) * 100);
  return `${formatted}%`;
}

export interface BuildInsightInput {
  source: 'overview' | 'ledger_chart';
  targetDate: string;
  artifactVersion: string;
  anomaly: AnomalyData | null;
  observedTotals?: { paymentValue: number; transactionCount: number } | null;
}

export function buildSameWeekdayInsight(input: BuildInsightInput): Insight {
  const { source, targetDate, artifactVersion, anomaly, observedTotals } = input;
  const weekday = getWeekdayLabel(targetDate);
  const shortDate = formatShortDate(targetDate);
  const insightKey = `same_weekday:${source}:${targetDate}:${artifactVersion}`;
  const ctaLabel =
    source === 'overview' ? 'Khám phá cùng Moni' : `Phân tích chi tiết ngày ${shortDate}`;
  const suggestedQuestion = `Ngày ${shortDate} cửa hàng bán thế nào so với các ${weekday} trước?`;
  const entryContext = {
    source,
    targetDate,
    artifactVersion,
  };

  if (!anomaly) {
    const segments =
      observedTotals && observedTotals.transactionCount >= 0
        ? [
            { text: `${weekday} ${shortDate} cửa hàng ghi nhận `, bold: false },
            { text: formatVnd(observedTotals.paymentValue), bold: true },
            {
              text: ` qua MoMo, nhưng chưa đủ dữ liệu các ${weekday} trước để đối chiếu trung vị.`,
              bold: false,
            },
          ]
        : [
            {
              text: `Ngày ${shortDate} chưa đủ dữ liệu cùng thứ để đối chiếu với trung vị gần đây.`,
              bold: false,
            },
          ];
    return {
      insightKey,
      tone: 'limited',
      segments,
      ctaLabel,
      suggestedQuestion,
      entryContext,
    };
  }

  const observedText = formatVnd(anomaly.observed);

  if (anomaly.relativeDifference === null) {
    return {
      insightKey,
      tone: 'limited',
      segments: [
        { text: `${weekday} ${shortDate} cửa hàng ghi nhận `, bold: false },
        { text: observedText, bold: true },
        {
          text: ` qua MoMo, trong khi trung vị các ${weekday} gần đây bằng 0đ nên chưa tính được tỷ lệ chênh lệch.`,
          bold: false,
        },
      ],
      ctaLabel,
      suggestedQuestion,
      entryContext,
    };
  }

  if (anomaly.relativeDifference > 0) {
    return {
      insightKey,
      tone: 'positive',
      segments: [
        { text: `${weekday} ${shortDate} cửa hàng ghi nhận `, bold: false },
        { text: observedText, bold: true },
        { text: ' qua MoMo, cao hơn ', bold: false },
        { text: formatPercent(anomaly.relativeDifference), bold: true },
        {
          text: ` so với trung vị các ${weekday} gần đây. Cùng Moni xem khung giờ nào đóng góp nhiều nhất nhé!`,
          bold: false,
        },
      ],
      ctaLabel,
      suggestedQuestion,
      entryContext,
    };
  }

  if (anomaly.relativeDifference === 0) {
    return {
      insightKey,
      tone: 'positive',
      segments: [
        { text: `${weekday} ${shortDate} cửa hàng ghi nhận `, bold: false },
        { text: observedText, bold: true },
        {
          text: ` qua MoMo, ngang bằng trung vị các ${weekday} gần đây. Cùng Moni xem khung giờ nào đóng góp nhiều nhất nhé!`,
          bold: false,
        },
      ],
      ctaLabel,
      suggestedQuestion,
      entryContext,
    };
  }

  return {
    insightKey,
    tone: 'constructive',
    segments: [
      { text: `${weekday} ${shortDate} cửa hàng ghi nhận `, bold: false },
      { text: observedText, bold: true },
      { text: ' qua MoMo, thấp hơn ', bold: false },
      { text: formatPercent(anomaly.relativeDifference), bold: true },
      {
        text: ` so với trung vị các ${weekday} gần đây. Anh/chị có thể cùng Moni kiểm tra khung giờ nào giảm để điều chỉnh phù hợp.`,
        bold: false,
      },
    ],
    ctaLabel,
    suggestedQuestion,
    entryContext,
  };
}

export interface BuildRecentDayInsightInput {
  targetDate: string;
  isReferenceDate: boolean;
  artifactVersion: string;
  paymentValue: number;
  prevMean: number;
  prevMax: number;
}

/** Build deterministic template insight for a single recent day vs the prior 7-day average/max. */
export function buildRecentDayInsight(input: BuildRecentDayInsightInput): Insight {
  const { targetDate, isReferenceDate, artifactVersion, paymentValue, prevMean, prevMax } = input;
  const weekday = getWeekdayLabel(targetDate);
  const shortDate = formatShortDate(targetDate);
  const insightKey = `recent_day:ledger_chart:${targetDate}:${artifactVersion}`;
  const ctaLabel = isReferenceDate
    ? 'Thử phương án cùng Moni'
    : `Phân tích chi tiết ngày ${shortDate}`;
  const suggestedQuestion = isReferenceDate
    ? 'Chị nên thử phương án nào để duy trì đà tăng trưởng này?'
    : `Ngày ${shortDate} cửa hàng bán thế nào so với 7 ngày trước đó?`;
  const entryContext: Insight['entryContext'] = {
    source: 'ledger_chart',
    targetDate,
    artifactVersion,
  };

  if (paymentValue >= prevMax && paymentValue > 0) {
    return {
      insightKey,
      tone: 'positive',
      segments: [
        { text: `Thật tuyệt! ${weekday} ${shortDate} cửa hàng đạt `, bold: false },
        { text: formatVnd(paymentValue), bold: true },
        {
          text: ' – mức cao nhất trong 7 ngày gần đây. Hãy cùng Moni thử mô phỏng một vài phương án kinh doanh để duy trì đà tăng trưởng nhé!',
          bold: false,
        },
      ],
      ctaLabel,
      suggestedQuestion,
      entryContext,
    };
  }

  const diff = paymentValue - prevMean;
  const up = diff >= 0;
  return {
    insightKey,
    tone: up ? 'positive' : 'constructive',
    segments: [
      { text: `${weekday} ${shortDate} cửa hàng ghi nhận `, bold: false },
      { text: formatVnd(paymentValue), bold: true },
      { text: ` qua MoMo, ${up ? 'cao hơn' : 'thấp hơn'} `, bold: false },
      { text: formatPercent(diff / prevMean), bold: true },
      {
        text: ' so với trung bình 7 ngày trước đó. Cùng Moni xem chi tiết theo từng khung giờ nhé!',
        bold: false,
      },
    ],
    ctaLabel,
    suggestedQuestion,
    entryContext,
  };
}

interface PeriodComparisonSpec {
  insightKey: string;
  titleSubject: string; // e.g. "Tuần 23/11 – 29/11" | "Tháng 11"
  prevSubject: string; // e.g. "tuần 16/11 – 22/11" | "tháng 10"
  paymentValue: number;
  partial: boolean;
  prev: { paymentValue: number; partial: boolean } | null;
  ctaLabel: string;
  suggestedQuestion: string;
  entryContext: Insight['entryContext'];
}

function buildPeriodComparisonInsight(spec: PeriodComparisonSpec): Insight {
  const {
    insightKey,
    titleSubject,
    prevSubject,
    paymentValue,
    partial,
    prev,
    ctaLabel,
    suggestedQuestion,
    entryContext,
  } = spec;

  if (partial || !prev || prev.partial || prev.paymentValue <= 0) {
    return {
      insightKey,
      tone: 'neutral',
      segments: [
        { text: `${titleSubject} ghi nhận `, bold: false },
        { text: formatVnd(paymentValue), bold: true },
        {
          text: ' qua MoMo. Cùng Moni xem xu hướng theo ngày và thử phương án phù hợp nhé!',
          bold: false,
        },
      ],
      ctaLabel,
      suggestedQuestion,
      entryContext,
    };
  }

  const diff = paymentValue - prev.paymentValue;
  const up = diff >= 0;
  return {
    insightKey,
    tone: up ? 'positive' : 'constructive',
    segments: [
      { text: `${titleSubject} đạt `, bold: false },
      { text: formatVnd(paymentValue), bold: true },
      { text: `, ${up ? 'tăng' : 'giảm'} `, bold: false },
      { text: formatPercent(diff / prev.paymentValue), bold: true },
      {
        text: ` so với ${prevSubject} (${formatVnd(prev.paymentValue)}). ${
          up
            ? 'Cùng Moni thử mô phỏng phương án để duy trì đà tăng trưởng nhé!'
            : 'Cùng Moni rà soát các khung giờ thấp điểm để tìm cơ hội cải thiện nhé!'
        }`,
        bold: false,
      },
    ],
    ctaLabel,
    suggestedQuestion,
    entryContext,
  };
}

export interface BuildWeekInsightInput {
  startDate: string;
  rangeLabel: string;
  window: { startLocalDate: string; endLocalDateExclusive: string };
  paymentValue: number;
  partial: boolean;
  isNewestComplete: boolean;
  prev: { rangeLabel: string; paymentValue: number; partial: boolean } | null;
  artifactVersion: string;
}

/** Build deterministic template insight for a weekly ledger comparison bucket. */
export function buildWeekInsight(input: BuildWeekInsightInput): Insight {
  const {
    startDate,
    rangeLabel,
    window,
    paymentValue,
    partial,
    isNewestComplete,
    prev,
    artifactVersion,
  } = input;
  return buildPeriodComparisonInsight({
    insightKey: `week:ledger_chart:${startDate}:${artifactVersion}`,
    titleSubject: `Tuần ${rangeLabel}`,
    prevSubject: prev ? `tuần ${prev.rangeLabel}` : '',
    paymentValue,
    partial,
    prev: prev ? { paymentValue: prev.paymentValue, partial: prev.partial } : null,
    ctaLabel: isNewestComplete ? 'Thử phương án cho tuần tới' : `Phân tích tuần ${rangeLabel}`,
    suggestedQuestion: isNewestComplete
      ? 'Tổng hợp tình hình kinh doanh tuần trước giúp chị nhé!'
      : `Tuần ${rangeLabel} cửa hàng kinh doanh thế nào?`,
    entryContext: {
      source: 'ledger_chart',
      period: 'week',
      startDate: window.startLocalDate,
      endDateExclusive: window.endLocalDateExclusive,
      artifactVersion,
    },
  });
}

export interface BuildMonthInsightInput {
  monthKey: string;
  window: { startLocalDate: string; endLocalDateExclusive: string };
  paymentValue: number;
  partial: boolean;
  isNewestComplete: boolean;
  prev: { monthKey: string; paymentValue: number; partial: boolean } | null;
  artifactVersion: string;
}

/** Build deterministic template insight for a monthly ledger comparison bucket. */
export function buildMonthInsight(input: BuildMonthInsightInput): Insight {
  const {
    monthKey,
    window,
    paymentValue,
    partial,
    isNewestComplete,
    prev,
    artifactVersion,
  } = input;
  const monthNumber = Number(monthKey.slice(5, 7));
  const prevMonthNumber = prev ? Number(prev.monthKey.slice(5, 7)) : 0;
  return buildPeriodComparisonInsight({
    insightKey: `month:ledger_chart:${monthKey}:${artifactVersion}`,
    titleSubject: `Tháng ${monthNumber}`,
    prevSubject: prev ? `tháng ${prevMonthNumber}` : '',
    paymentValue,
    partial,
    prev: prev ? { paymentValue: prev.paymentValue, partial: prev.partial } : null,
    ctaLabel: isNewestComplete
      ? 'Khám phá phương án cho tháng tới'
      : `Phân tích chi tiết tháng ${monthNumber}`,
    suggestedQuestion: `Phân tích kết quả kinh doanh tháng ${monthNumber} giúp chị nhé!`,
    entryContext: {
      source: 'ledger_chart',
      period: 'month',
      startDate: window.startLocalDate,
      endDateExclusive: window.endLocalDateExclusive,
      artifactVersion,
    },
  });
}

export interface BuildGoldenHourInsightInput {
  date: string;
  hourStart: number;
  hourEndExclusive: number;
  label: string;
  growthRate: number;
  artifactVersion: string;
}

/** Build deterministic template insight for the overview golden-hour slot. */
export function buildGoldenHourInsight(input: BuildGoldenHourInsightInput): Insight {
  const { date, hourStart, hourEndExclusive, label, growthRate, artifactVersion } = input;
  return {
    insightKey: `golden_hour:overview:${date}:${artifactVersion}`,
    tone: 'positive',
    segments: [
      {
        text: 'Chúc mừng anh/chị có một ngày kinh doanh đầy năng suất! Đặc biệt, giá trị thanh toán trong khung giờ ',
        bold: false,
      },
      { text: label, bold: true },
      { text: ' tăng ', bold: false },
      { text: formatPercent(growthRate), bold: true },
      {
        text: ' so với hôm qua. Hãy cùng Moni khám phá thêm cơ hội để duy trì đà tăng trưởng nhé!',
        bold: false,
      },
    ],
    ctaLabel: 'Khám phá cùng Moni',
    suggestedQuestion: `Khung giờ ${label} hôm nay kinh doanh tốt thế nào em?`,
    entryContext: {
      source: 'overview',
      targetDate: date,
      hourStart,
      hourEndExclusive,
      artifactVersion,
    },
  };
}
