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
