import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import type { Insight } from '@/contracts';
import { MoniInsightCard } from './MoniInsightCard';
import { resetPlayedInsightKeysForTests } from './playedInsightKeys';

const sampleInsight: Insight = {
  insightKey: 'test:key:1',
  tone: 'positive',
  segments: [
    { text: 'Doanh thu đạt ', bold: false },
    { text: '8.793.000đ', bold: true },
    { text: '!', bold: false },
  ],
  ctaLabel: 'Khám phá cùng Moni',
  suggestedQuestion: 'Hôm nay bán thế nào?',
  entryContext: {
    source: 'overview',
    targetDate: '2026-11-30',
    artifactVersion: 'snap-2026-11-30-v1',
  },
};

function mockMatchMedia(reduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('MoniInsightCard', () => {
  beforeEach(() => {
    resetPlayedInsightKeysForTests();
    mockMatchMedia(false);
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('gõ chữ từng ký tự, chỉ hiện CTA sau khi gõ xong và chỉ chạy animation 1 lần mỗi insightKey', async () => {
    const onCta = vi.fn();
    const { unmount } = render(
      <MoniInsightCard insight={sampleInsight} onCta={onCta} />
    );

    // Đang gõ: chưa hiện CTA
    expect(screen.queryByRole('button', { name: /Khám phá cùng Moni/ })).not.toBeInTheDocument();

    // Tua hết thời gian gõ (~25 chars * 28ms + buffer)
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1500);
    });

    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Doanh thu đạt 8.793.000đ!');
    const ctaBtn = screen.getByRole('button', { name: 'Khám phá cùng Moni →' });
    expect(ctaBtn).toBeInTheDocument();

    fireEvent.click(ctaBtn);
    expect(onCta).toHaveBeenCalledWith(sampleInsight);

    // Mount lại cùng insightKey -> hiện đủ chữ ngay lập tức, không chạy lại animation
    unmount();
    render(<MoniInsightCard insight={sampleInsight} onCta={onCta} />);
    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Doanh thu đạt 8.793.000đ!');
    expect(screen.getByRole('button', { name: 'Khám phá cùng Moni →' })).toBeInTheDocument();
  });

  it('bấm vào văn bản khi đang gõ sẽ hiện đầy đủ ngay lập tức và không kích hoạt onCta', () => {
    const onCta = vi.fn();
    render(
      <MoniInsightCard
        insight={{ ...sampleInsight, insightKey: 'test:key:skip' }}
        onCta={onCta}
      />
    );

    expect(screen.queryByRole('button', { name: /Khám phá cùng Moni/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId('moni-insight-text'));

    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Doanh thu đạt 8.793.000đ!');
    expect(screen.getByRole('button', { name: 'Khám phá cùng Moni →' })).toBeInTheDocument();
    expect(onCta).not.toHaveBeenCalled();
  });

  it('tôn trọng prefers-reduced-motion: hiện toàn bộ văn bản và CTA ngay lập tức', () => {
    mockMatchMedia(true);
    const onCta = vi.fn();
    render(
      <MoniInsightCard
        insight={{ ...sampleInsight, insightKey: 'test:key:reduced' }}
        onCta={onCta}
      />
    );

    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Doanh thu đạt 8.793.000đ!');
    expect(screen.getByRole('button', { name: 'Khám phá cùng Moni →' })).toBeInTheDocument();
  });

  it('hiển thị skeleton khi loading, thông báo gọn khi error và không render khi insight = null', () => {
    const { rerender, container } = render(
      <MoniInsightCard insight={null} loading onCta={vi.fn()} />
    );
    expect(container.querySelector('[aria-busy="true"]')).toBeInTheDocument();

    rerender(<MoniInsightCard insight={null} error="Lỗi tải nhận xét" onCta={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Lỗi tải nhận xét');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();

    rerender(<MoniInsightCard insight={null} onCta={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });
});
