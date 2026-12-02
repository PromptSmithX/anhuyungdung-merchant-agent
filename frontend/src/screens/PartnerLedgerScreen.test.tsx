import { describe, it, expect, beforeEach, afterEach, vi, type MockInstance } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { dataSource, MockDataSource, type DataSource } from '@/data';
import { decodeEntryContext } from '@/contracts';
import { PartnerLedgerScreen } from './PartnerLedgerScreen';
import {
  DEFAULT_REFERENCE_DATE,
  getWeekRange,
  getWeekDays,
  getMonthGrid,
  formatRevenueDayLabel,
  formatRevenueWeekLabel,
  formatRevenueMonthLabel,
  getPreviousMonthBannerText,
} from '@/features/partner/so-thu-chi/calendar';

function ChatLocationSpy() {
  const loc = useLocation();
  return <div data-testid="chat-route">{`${loc.pathname}${loc.search}`}</div>;
}

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

function renderScreen(initialRoute = '/doi-tac/so-thu-chi') {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/doi-tac/so-thu-chi" element={<PartnerLedgerScreen />} />
          <Route path="/chat" element={<ChatLocationSpy />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

describe('Logic ngày và lịch (calendar.ts)', () => {
  const refDate = '2026-11-27';

  it('DEFAULT_REFERENCE_DATE là 2026-11-30 (fallback cho fixture/gallery)', () => {
    expect(DEFAULT_REFERENCE_DATE).toBe('2026-11-30');
  });

  it('getWeekRange tính đúng Thứ 2 (23/11) đến Chủ nhật (29/11)', () => {
    const { start, end } = getWeekRange(refDate);
    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth() + 1).toBe(11);
    expect(start.getDate()).toBe(23);

    expect(end.getFullYear()).toBe(2026);
    expect(end.getMonth() + 1).toBe(11);
    expect(end.getDate()).toBe(29);
  });

  it('getWeekDays trả về 7 ngày trong tuần với ngày 27 là today, 28-29 là tương lai & weekend', () => {
    const days = getWeekDays(refDate, refDate);
    expect(days).toHaveLength(7);
    expect(days[0].dayNumber).toBe(23);
    expect(days[4].dayNumber).toBe(27);
    expect(days[4].isToday).toBe(true);
    expect(days[5].isWeekend).toBe(true);
    expect(days[5].isFuture).toBe(true);
  });

  it('getMonthGrid bắt đầu từ Thứ 2 (26/10) và ngày 1/11 có nhãn "1/11"', () => {
    const grid = getMonthGrid(refDate, refDate);
    expect(grid.length % 7).toBe(0);
    expect(grid[0].dayNumber).toBe(26);
    const nov1 = grid.find((d) => d.dateString === '2026-11-01');
    expect(nov1?.label).toBe('1/11');
  });

  it('các hàm định dạng nhãn doanh thu và banner tháng trước', () => {
    expect(formatRevenueDayLabel('2026-11-27')).toBe('Doanh thu ngày 27/11');
    expect(formatRevenueWeekLabel(refDate)).toBe('Doanh thu tuần 23/11 - 29/11');
    expect(formatRevenueMonthLabel(refDate)).toBe('Doanh thu tháng 11/2026');
    expect(getPreviousMonthBannerText(refDate)).toBe('Nhìn lại doanh thu tháng 10/2026');
  });
});

describe('Màn hình Sổ thu chi v2 (PartnerLedgerScreen)', () => {
  let fastMock: MockDataSource;
  let getLedgerSpy: MockInstance<DataSource['getLedger']>;
  let getLedgerInsightSpy: MockInstance<DataSource['getLedgerInsight']>;

  beforeEach(() => {
    vi.useRealTimers();
    if (typeof window.PointerEvent === 'undefined') {
      (window as unknown as { PointerEvent: typeof MouseEvent }).PointerEvent = MouseEvent;
    }
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === '(prefers-reduced-motion: reduce)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    fastMock = new MockDataSource({ disableDelay: true });
    vi.spyOn(dataSource, 'createSession').mockImplementation(() => fastMock.createSession());
    getLedgerSpy = vi
      .spyOn(dataSource, 'getLedger')
      .mockImplementation((q, signal) => fastMock.getLedger(q, signal));
    getLedgerInsightSpy = vi
      .spyOn(dataSource, 'getLedgerInsight')
      .mockImplementation((q, signal) => fastMock.getLedgerInsight(q, signal));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('hiển thị 4 chip đúng nhãn ("Hôm nay", "Tuần", "Tháng", "Tùy chỉnh"), doanh thu mặc định và loại bỏ các khối cũ', async () => {
    renderScreen();

    expect(screen.getByRole('heading', { name: 'Sổ thu chi' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Hôm nay' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Tuần' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tab', { name: 'Tháng' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tab', { name: 'Tùy chỉnh' })).toHaveAttribute('aria-selected', 'false');

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('8.793.000đ');
    expect(screen.getByText('Báo cáo tuần trước đã có')).toBeInTheDocument();
    expect(screen.getByText('So sánh 7 ngày gần đây')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('2,5%');
    });

    expect(screen.getByLabelText('Thứ × giờ')).toBeInTheDocument();
    expect(screen.getByLabelText('Khách hàng cần quan tâm')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('Hỏi Moni về nhóm khách này')).toBeInTheDocument();
    expect(screen.getByText('Ghi nhận khoản thu / chi ngoài MoMo')).toBeInTheDocument();
    expect(screen.getByText('Phân tích biến động thu chi và thử phương án kinh doanh')).toBeInTheDocument();
    expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();

    // Các khối đã bỏ trong prototype v2 không còn xuất hiện
    expect(screen.queryByText('Mở rộng')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Tìm kiếm giao dịch')).not.toBeInTheDocument();
    expect(
      screen.queryByPlaceholderText('Hỏi doanh thu theo giờ, ngày, tuần,...')
    ).not.toBeInTheDocument();
  });

  it('chuyển slide qua tab và vuốt ngoài biểu đồ đổi insight giữa recent_day và same_weekday, giữ nguyên cột chọn riêng mỗi slide', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('2,5%');
    });

    expect(getLedgerInsightSpy).toHaveBeenCalledWith(
      { kind: 'recent_day', targetDate: '2026-11-30' },
      expect.any(AbortSignal)
    );

    // Chọn cột 29/11 trên Slide 0 -> cập nhật revenue portlet + recent_day insight
    const recentChart = screen.getByLabelText('So sánh 7 ngày gần đây');
    fireEvent.click(within(recentChart).getByRole('button', { name: /29\/11:/ }));

    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith(
        { kind: 'recent_day', targetDate: '2026-11-29' },
        expect.any(AbortSignal)
      );
      expect(screen.getByText('Doanh thu ngày 29/11')).toBeInTheDocument();
      expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('5.119.000đ');
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('5.119.000đ');
    });

    // Chuyển sang Slide 1 qua tab "Cùng thứ (T2)" -> insight đổi sang kind: same_weekday
    fireEvent.click(screen.getByRole('tab', { name: 'Cùng thứ (T2)' }));

    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith(
        { kind: 'same_weekday', targetDate: '2026-11-30' },
        expect.any(AbortSignal)
      );
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('8,1%');
    });

    // Chọn cột 23/11 trên Slide 1 -> cập nhật revenue portlet & same_weekday insight
    const sameDayChart = screen.getByLabelText('So sánh cùng thứ');
    fireEvent.click(within(sameDayChart).getByRole('button', { name: /23\/11:/ }));

    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith(
        { kind: 'same_weekday', targetDate: '2026-11-23' },
        expect.any(AbortSignal)
      );
      expect(screen.getByText('Doanh thu ngày 23/11')).toBeInTheDocument();
      expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('8.222.000đ');
    });

    // Vuốt sang phải trên vùng portlet để quay lại Slide 0 -> vẫn giữ cột 29/11 trên Slide 0
    const portlet = screen.getByLabelText('So sánh doanh thu');
    fireEvent.pointerDown(portlet, { clientX: 80, clientY: 80 });
    fireEvent.pointerUp(portlet, { clientX: 160, clientY: 82 });

    await waitFor(() => {
      expect(screen.getByRole('tab', { name: '7 ngày gần đây' })).toHaveAttribute(
        'aria-selected',
        'true'
      );
      expect(screen.getByText('Doanh thu ngày 29/11')).toBeInTheDocument();
      expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('5.119.000đ');
    });
  });

  it('chọn "Tuần" mặc định chọn selectedBucketKey (2026-11-23), hiển thị "Doanh thu tuần 23/11 – 29/11" và nhãn cột partial "đang cập nhật"', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Tuần' }));

    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith(
        { kind: 'week', startDate: '2026-11-23' },
        expect.any(AbortSignal)
      );
      expect(screen.getByText('Doanh thu tuần 23/11 – 29/11')).toBeInTheDocument();
    });

    expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('60.031.000đ');
    expect(screen.getByText('So sánh 4 tuần gần đây')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /23\/11 – 29\/11:/ })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(screen.getByText('đang cập nhật')).toBeInTheDocument();

    // Cột partial vẫn bấm chọn được
    fireEvent.click(screen.getByRole('button', { name: /30\/11 – 06\/12:/ }));
    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith(
        { kind: 'week', startDate: '2026-11-30' },
        expect.any(AbortSignal)
      );
      expect(screen.getByText('Doanh thu tuần 30/11 – 06/12')).toBeInTheDocument();
    });
  });

  it.each([
    { period: 'week' as const, tab: 'Tuần', kind: 'week', text: 'Tuần 23/11 – 29/11 đạt', cta: 'Thử phương án cho tuần tới →' },
    { period: 'month' as const, tab: 'Tháng', kind: 'month', text: 'Tháng 11 đạt', cta: 'Khám phá phương án cho tháng tới →' },
  ])('chuyển sang $tab giữ insight cũ mờ trong lúc tải và kết thúc loading khi insight đúng kỳ trả về', async ({ period, tab, kind, text, cta }) => {
    const pendingLedger = createDeferred<Awaited<ReturnType<DataSource['getLedger']>>>();
    const pendingInsight = createDeferred<Awaited<ReturnType<DataSource['getLedgerInsight']>>>();
    getLedgerSpy.mockImplementation((q, signal) =>
      q.period === period ? pendingLedger.promise : fastMock.getLedger(q, signal)
    );
    getLedgerInsightSpy.mockImplementation((q, signal) =>
      typeof q === 'object' && q.kind === kind
        ? pendingInsight.promise
        : fastMock.getLedgerInsight(q, signal)
    );
    renderScreen();
    await waitFor(() => expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Thứ Hai 30/11'));

    fireEvent.click(screen.getByRole('tab', { name: tab }));
    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Thứ Hai 30/11');
    expect(screen.getByTestId('moni-insight-card')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('moni-insight-card')).toHaveClass('opacity-50');

    pendingLedger.resolve(await fastMock.getLedger({ period }));
    await waitFor(() => expect(getLedgerInsightSpy).toHaveBeenCalledWith(
      period === 'month' ? { kind: 'month', month: '2026-11' } : { kind: 'week', startDate: '2026-11-23' },
      expect.any(AbortSignal)
    ));
    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Thứ Hai 30/11');
    expect(screen.getByTestId('moni-insight-card')).toHaveAttribute('aria-busy', 'true');

    pendingInsight.resolve(await fastMock.getLedgerInsight(
      period === 'month' ? { kind: 'month', month: '2026-11' } : { kind: 'week', startDate: '2026-11-23' }
    ));
    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent(text);
      expect(screen.getByRole('button', { name: cta })).toBeEnabled();
      expect(screen.getByTestId('moni-insight-card')).not.toHaveAttribute('aria-busy');
      expect(screen.getByTestId('moni-insight-card')).not.toHaveClass('opacity-50');
      expect(screen.getByTestId('revenue-amount-value').parentElement?.parentElement).not.toHaveClass('opacity-75');
      expect(screen.queryByLabelText('Đang tải nhận xét từ Moni')).not.toBeInTheDocument();
    });
  });

  it('chọn "Tháng" và bấm cột tháng 10 tải insight tháng 10 và đồng bộ doanh thu, cột T6 có nhãn "đang cập nhật"', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Tháng' }));

    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith(
        { kind: 'month', month: '2026-11' },
        expect.any(AbortSignal)
      );
      expect(screen.getByText('Doanh thu tháng 11')).toBeInTheDocument();
    });

    expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('270.883.000đ');
    expect(screen.getByText('So sánh 6 tháng gần đây')).toBeInTheDocument();
    expect(screen.getByText('đang cập nhật')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('Tháng 11 đạt');
      expect(screen.getByRole('button', { name: 'Khám phá phương án cho tháng tới →' })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /tháng 10:/ }));

    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith(
        { kind: 'month', month: '2026-10' },
        expect.any(AbortSignal)
      );
      expect(screen.getByText('Doanh thu tháng 10')).toBeInTheDocument();
      expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('289.190.000đ');
    });
  });

  it('chọn ô heatmap cập nhật dòng thông tin và ring hồng duy nhất một ô tại một thời điểm', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    const cellT7 = screen.getByRole('button', { name: /T7 · 15h–18h:/ });
    const cellT2 = screen.getByRole('button', { name: /T2 · 06h–09h:/ });

    fireEvent.click(cellT7);
    expect(cellT7).toHaveAttribute('aria-pressed', 'true');
    expect(cellT7).toHaveClass('ring-2', 'ring-brand');
    expect(
      screen.getByText(/T7 · 15h–18h: trung bình 6\.973\.750đ\/ngày/)
    ).toBeInTheDocument();

    fireEvent.click(cellT2);
    expect(cellT2).toHaveAttribute('aria-pressed', 'true');
    expect(cellT7).toHaveAttribute('aria-pressed', 'false');
    expect(
      screen.getByText(/T2 · 06h–09h: trung bình 1\.141\.200đ\/ngày/)
    ).toBeInTheDocument();
  });

  it('các CTA mở /chat mang đúng ctx, câu hỏi gợi ý và topic (simulation, heatmap, customers, weekly_report, golden_hour)', async () => {
    // 1. MoniInsightCard CTA -> topic=simulation
    const r1 = renderScreen();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Thử phương án cùng Moni →' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Thử phương án cùng Moni →' }));
    let routeEl = await screen.findByTestId('chat-route');
    let url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(url.searchParams.get('topic')).toBe('simulation');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'ledger_chart',
      targetDate: '2026-11-30',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    r1.unmount();

    // 2. Heatmap CTA -> topic=heatmap
    const r2 = renderScreen();
    const heatmapCta = await screen.findByRole('button', { name: 'Hỏi Moni về biểu đồ này' });
    fireEvent.click(heatmapCta);
    routeEl = await screen.findByTestId('chat-route');
    url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(url.searchParams.get('topic')).toBe('heatmap');
    expect(url.searchParams.get('q')).toBe(
      'Biểu đồ này cho chị biết điều gì về các khung giờ kinh doanh?'
    );
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'heatmap',
      period: 'today',
      startDate: '2026-11-01',
      endDateExclusive: '2026-12-01',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    r2.unmount();

    // 3. Customers CTA -> topic=customers
    const r3 = renderScreen();
    await waitFor(() => {
      expect(screen.getByText('48')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Hỏi Moni về nhóm khách này' }));
    routeEl = await screen.findByTestId('chat-route');
    url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(url.searchParams.get('topic')).toBe('customers');
    expect(url.searchParams.get('q')).toBe(
      'Cho chị biết thêm về nhóm khách quen lâu chưa quay lại nhé!'
    );
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'customers',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    r3.unmount();

    // 4. Weekly report banner -> topic=weekly_report
    const r4 = renderScreen();
    await waitFor(() => {
      expect(screen.getByRole('button', { name: 'Xem ngay' })).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Xem ngay' }));
    routeEl = await screen.findByTestId('chat-route');
    url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(url.searchParams.get('topic')).toBe('weekly_report');
    expect(url.searchParams.get('q')).toBe('Tổng hợp tình hình kinh doanh tuần trước giúp chị nhé!');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'weekly_report',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    r4.unmount();

    // 5. Header support icon -> topic=golden_hour
    const r5 = renderScreen();
    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Hỗ trợ khách hàng' }));
    routeEl = await screen.findByTestId('chat-route');
    url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(url.searchParams.get('topic')).toBe('golden_hour');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'ledger',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    r5.unmount();

    // 6. Floating Moni button -> topic=simulation
    const r6 = renderScreen();
    const floatingBtn = screen.getByRole('link', { name: 'Mở chat với Moni AI' });
    fireEvent.click(floatingBtn);
    routeEl = await screen.findByTestId('chat-route');
    url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(url.searchParams.get('topic')).toBe('simulation');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'ledger',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    r6.unmount();
  });

  it('giữ nội dung insight cũ khi insight mới đang tải (không flash) và hiển thị lỗi kèm nút Thử lại chỉ trong thẻ insight khi insight thất bại', async () => {
    const slowNov29 = createDeferred<Awaited<ReturnType<MockDataSource['getLedgerInsight']>>>();
    let failNov28 = true;

    getLedgerInsightSpy.mockImplementation((q, signal) => {
      if (typeof q === 'object' && q.kind === 'recent_day' && q.targetDate === '2026-11-29') {
        return slowNov29.promise;
      }
      if (typeof q === 'object' && q.kind === 'recent_day' && q.targetDate === '2026-11-28') {
        if (failNov28) {
          return Promise.reject(new Error('Không thể tải phân tích ngày 28/11'));
        }
      }
      return fastMock.getLedgerInsight(q, signal);
    });

    renderScreen();

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('8.793.000đ');
    });

    const recentChart = screen.getByLabelText('So sánh 7 ngày gần đây');
    fireEvent.click(within(recentChart).getByRole('button', { name: /29\/11:/ }));

    // Đang tải 29/11 -> nội dung 30/11 vẫn hiển thị, không flash skeleton
    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('8.793.000đ');
    expect(screen.queryByLabelText('Đang tải nhận xét từ Moni')).not.toBeInTheDocument();

    slowNov29.resolve(
      await fastMock.getLedgerInsight({ kind: 'recent_day', targetDate: '2026-11-29' })
    );

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('5.119.000đ');
    });

    // Bấm 28/11 (lỗi) -> chỉ thẻ insight hiện lỗi + Thử lại, biểu đồ phía trên vẫn hiển thị
    fireEvent.click(within(recentChart).getByRole('button', { name: /28\/11:/ }));

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-error')).toHaveTextContent(
        'Không thể tải phân tích ngày 28/11'
      );
    });
    expect(screen.getByLabelText('So sánh 7 ngày gần đây')).toBeInTheDocument();

    failNov28 = false;
    fireEvent.click(within(screen.getByTestId('moni-insight-error')).getByRole('button', { name: 'Thử lại' }));

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('12.623.000đ');
    });
  });

  it('ẩn/hiện doanh thu dùng "••••••••" và chọn "Tùy chỉnh" mở CustomRangeSheet', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByLabelText('Ẩn doanh thu'));
    expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('••••••••');

    fireEvent.click(screen.getByLabelText('Hiện doanh thu'));
    expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('8.793.000đ');

    fireEvent.click(screen.getByRole('tab', { name: 'Tùy chỉnh' }));
    expect(screen.getByText('Chọn khoảng thời gian')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Từ ngày'), { target: { value: '2026-10-01' } });
    fireEvent.change(screen.getByLabelText('Đến ngày'), { target: { value: '2026-11-30' } });
    fireEvent.click(screen.getByRole('button', { name: 'Áp dụng' }));

    await waitFor(() => {
      expect(getLedgerSpy).toHaveBeenCalledWith(
        {
          period: 'custom',
          startDate: '2026-10-01',
          endDateExclusive: '2026-12-01',
        },
        expect.any(AbortSignal)
      );
      expect(screen.getByText('Kỳ tùy chỉnh (01/10 – 30/11)')).toBeInTheDocument();
    });
    expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('560.073.000đ');
  });

  it('hiển thị lỗi kèm nút Thử lại khi tải ledger thất bại', async () => {
    getLedgerSpy.mockRejectedValueOnce(new Error('Mất kết nối máy chủ'));

    renderScreen();

    await waitFor(() => {
      expect(screen.getAllByText('Mất kết nối máy chủ').length).toBeGreaterThanOrEqual(1);
    });

    const retryButtons = screen.getAllByRole('button', { name: 'Thử lại' });
    fireEvent.click(retryButtons[0]);

    await waitFor(() => {
      expect(screen.getByTestId('revenue-amount-value')).toHaveTextContent('8.793.000đ');
    });
  });
});
