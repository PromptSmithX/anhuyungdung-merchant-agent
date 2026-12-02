import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { ChatTurnSchema } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { AtRiskSummaryCard, type AtRiskSummaryUiCard } from './AtRiskSummaryCard';
import { KpiSeriesCard, type KpiSeriesUiCard } from './KpiSeriesCard';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const series = ChatTurnSchema.parse(chatTurnsFixture.turns[1].turn).uiCards[0] as KpiSeriesUiCard;
const risk = ChatTurnSchema.parse(chatTurnsFixture.turns[4].turn).uiCards[0] as AtRiskSummaryUiCard;
const hourly: KpiSeriesUiCard = {
  ...series,
  bars: Array.from({ length: 15 }, (_, index) => ({
    key: String(index + 6).padStart(2, '0'),
    label: `${String(index + 6).padStart(2, '0')}:00–${String(index + 7).padStart(2, '0')}:00`,
    value: index === 10 ? 100 : index,
    highlight: index === 10 ? 'top' : null,
  })),
};

describe('KpiSeriesCard mobile overflow', () => {
  it.each([360, 430])('reveals the highlighted 16h bucket in a 15-hour series at %ipx', (width) => {
    // JSDOM has no layout: supply the chart viewport and the peak slot position.
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(width - 100);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(750);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(44);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return { left: this.getAttribute('aria-label')?.startsWith('16:00') ? 500 : 0 } as DOMRect;
    });
    render(<KpiSeriesCard card={hourly} />);

    expect(screen.getAllByRole('button')).toHaveLength(15);
    expect(screen.getByText('6h')).toBeInTheDocument();
    expect(screen.getByText('16h')).toBeInTheDocument();
    expect(screen.queryByText('06:00–07:00')).toBeNull();
    expect(screen.getByRole('region').scrollLeft).toBe(500 - (width - 100 - 44) / 2);
    expect(screen.getByText(/Vuốt ngang/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^16:00–17:00:/ }));
    expect(screen.getByRole('status')).toHaveTextContent('16:00–17:00: 100đ');
  });

  it('reveals the peak when highlights are absent, including short series with long labels', () => {
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(250);
    vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(160);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
      return { left: this.getAttribute('aria-label')?.startsWith('Ngày cao nhất') ? 330 : 0 } as DOMRect;
    });
    render(<KpiSeriesCard card={{
      ...series,
      groupBy: 'day',
      bars: [
        { key: 'a', label: 'Ngày đầu của khoảng thời gian', value: 1, highlight: null },
        { key: 'b', label: 'Ngày cao nhất của khoảng thời gian', value: 9, highlight: null },
      ],
    }} />);
    expect(screen.getByRole('region').scrollLeft).toBe(285);
    expect(screen.getByText(/Vuốt ngang/)).toBeInTheDocument();
    expect(screen.getByText('Ngày cao nhất của khoảng thời gian')).toBeInTheDocument();
  });

  it('keeps labels for hourly keys without a numeric hour and handles empty bars', () => {
    const { rerender } = render(<KpiSeriesCard card={{
      ...series,
      bars: [{ key: 'unknown', label: 'Chưa rõ giờ', value: 1, highlight: null }],
    }} />);
    expect(screen.getByText('Chưa rõ giờ')).toBeInTheDocument();
    expect(screen.queryByText(/Vuốt ngang/)).toBeNull();
    rerender(<KpiSeriesCard card={{ ...series, bars: [] }} />);
    expect(screen.getByText('Chưa có dữ liệu chuỗi')).toBeInTheDocument();
  });
});

describe('AtRiskSummaryCard distribution emphasis', () => {
  const headings = [
    'Khung giờ khách thường giao dịch',
    'Khách thường thanh toán bao nhiêu?',
    'Thời gian chưa ghi nhận giao dịch',
  ];

  it.each(['share', 'count', 'zero'] as const)('emphasizes only one positive maximum using %s', (mode) => {
    const buckets = [
      { key: 'first', label: 'Nhóm đầu', count: mode === 'zero' ? 0 : 8, share: mode === 'count' ? null : mode === 'zero' ? 0 : 0.4 },
      { key: 'peak', label: 'Nhóm đông nhất', count: mode === 'zero' ? 0 : 12, share: mode === 'count' ? null : mode === 'zero' ? 0 : 0.6 },
      { key: 'gt_60d', label: 'Trên 60 ngày', count: 0, share: mode === 'count' ? null : 0 },
    ];
    render(<AtRiskSummaryCard card={{
      ...risk,
      profile: { ...risk.profile!, hourShare: buckets, valueBands: buckets, recencyBands: buckets },
    }} />);

    for (const heading of headings) {
      const section = screen.getByText(heading).closest('article')!;
      const bars = section.querySelectorAll('.bg-brand');
      expect(bars).toHaveLength(mode === 'zero' ? 0 : 1);
      const zeroLabel = within(section).getByText('Trên 60 ngày');
      expect(zeroLabel).not.toHaveClass('text-brand');
      if (mode !== 'zero') {
        expect(within(section).getByText('Nhóm đông nhất').parentElement?.parentElement)
          .toContainElement(bars[0] as HTMLElement);
      }
    }
  });

  it('chooses a single bucket when positive maxima are tied', () => {
    const buckets = ['first', 'second'].map((key) => ({ key, label: key, count: 5, share: 0.5 }));
    render(<AtRiskSummaryCard card={{
      ...risk,
      profile: { ...risk.profile!, hourShare: buckets, valueBands: buckets, recencyBands: buckets },
    }} />);
    for (const heading of headings) {
      expect(screen.getByText(heading).closest('article')!.querySelectorAll('.bg-brand')).toHaveLength(1);
    }
  });
});
