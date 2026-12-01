import { describe, it, expect, beforeEach, afterEach, vi, type MockInstance } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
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
    expect(days[0].isWeekend).toBe(false);
    expect(days[0].isToday).toBe(false);

    expect(days[4].dayNumber).toBe(27);
    expect(days[4].isToday).toBe(true);
    expect(days[4].isFuture).toBe(false);

    expect(days[5].dayNumber).toBe(28);
    expect(days[5].isWeekend).toBe(true);
    expect(days[5].isFuture).toBe(true);

    expect(days[6].dayNumber).toBe(29);
    expect(days[6].isWeekend).toBe(true);
    expect(days[6].isFuture).toBe(true);
  });

  it('getMonthGrid bắt đầu từ Thứ 2 (26/10) và ngày 1/11 có nhãn "1/11"', () => {
    const grid = getMonthGrid(refDate, refDate);
    expect(grid.length % 7).toBe(0);

    expect(grid[0].dayNumber).toBe(26);
    expect(grid[0].month).toBe(10);
    expect(grid[0].isCurrentMonth).toBe(false);

    const nov1 = grid.find((d) => d.dateString === '2026-11-01');
    expect(nov1).toBeDefined();
    expect(nov1?.label).toBe('1/11');
    expect(nov1?.isCurrentMonth).toBe(true);
  });

  it('các hàm định dạng nhãn doanh thu và banner tháng trước', () => {
    expect(formatRevenueDayLabel('2026-11-27')).toBe('Doanh thu ngày 27/11');
    expect(formatRevenueWeekLabel(refDate)).toBe('Doanh thu tuần 23/11 - 29/11');
    expect(formatRevenueMonthLabel(refDate)).toBe('Doanh thu tháng 11/2026');
    expect(getPreviousMonthBannerText(refDate)).toBe('Nhìn lại doanh thu tháng 10/2026');
  });
});

describe('Màn hình Sổ thu chi (PartnerLedgerScreen)', () => {
  let fastMock: MockDataSource;
  let getLedgerSpy: MockInstance<DataSource['getLedger']>;
  let getLedgerInsightSpy: MockInstance<DataSource['getLedgerInsight']>;

  beforeEach(() => {
    vi.useRealTimers();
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
      .mockImplementation((d, signal) => fastMock.getLedgerInsight(d, signal));
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('mặc định chọn "Hôm nay", hiển thị "Doanh thu hôm nay (30/11)", 8.793.000đ, banner tuần trước, heatmap, khách hàng và caption snapshot', async () => {
    renderScreen();

    expect(screen.getByRole('heading', { name: 'Sổ thu chi' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Hôm nay' })).toHaveAttribute('aria-selected', 'true');

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    expect(screen.getByText('8.793.000đ', { selector: '.text-4xl' })).toBeInTheDocument();
    expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('8.793.000đ');
    expect(screen.getByText('Trung vị 8,14 triệu')).toBeInTheDocument();
    expect(screen.getByText('Báo cáo tuần trước đã có')).toBeInTheDocument();
    expect(screen.getByLabelText('So sánh cùng thứ')).toBeInTheDocument();
    expect(screen.getByLabelText('Thứ × giờ')).toBeInTheDocument();
    expect(screen.getByLabelText('Khách hàng cần quan tâm')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('Ghi nhận khoản thu / chi ngoài MoMo')).toBeInTheDocument();
    expect(
      screen.getByText('Chưa hỗ trợ xem danh sách giao dịch trong bản demo')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Tổng doanh thu và biểu đồ phía trên được tính từ 66 giao dịch.')
    ).toBeInTheDocument();
    expect(screen.queryByText('Không có giao dịch nào')).not.toBeInTheDocument();
    expect(screen.getByText('Dữ liệu mô phỏng · đến 30/11/2026')).toBeInTheDocument();
  });

  it('chuyển sang "Tháng này" hiển thị "Doanh thu tháng 11", tổng tháng 270.883.000đ, banner tuần trước và lịch tháng', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Tháng này' }));

    await waitFor(() => {
      expect(screen.getByText('Doanh thu tháng 11')).toBeInTheDocument();
    });

    expect(screen.getByText('270.883.000đ')).toBeInTheDocument();
    expect(
      screen.getByText('Tổng doanh thu và biểu đồ phía trên được tính từ 2.889 giao dịch.')
    ).toBeInTheDocument();
    expect(screen.getByText('Báo cáo tuần trước đã có')).toBeInTheDocument();
    expect(screen.getByText('Đóng lịch')).toBeInTheDocument();
    expect(screen.getByText('1/11')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Đóng lịch'));
    expect(screen.getByText('Mở lịch')).toBeInTheDocument();
  });

  it('bấm cột 23/11 gọi getLedgerInsight cho 2026-11-23, cập nhật insight/series và giữ nguyên tổng doanh thu kỳ', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    const initialLedgerCalls = getLedgerSpy.mock.calls.length;

    const bar23 = screen.getByRole('button', { name: /23\/11:/ });
    fireEvent.click(bar23);

    await waitFor(() => {
      expect(getLedgerInsightSpy).toHaveBeenCalledWith('2026-11-23', expect.any(AbortSignal));
    });

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('8.222.000đ');
    });

    expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    expect(screen.getByText('8.793.000đ', { selector: '.text-4xl' })).toBeInTheDocument();
    expect(getLedgerSpy).toHaveBeenCalledTimes(initialLedgerCalls);
  });

  it('phản hồi trễ từ lần bấm cột cũ không ghi đè lần bấm cột mới hơn', async () => {
    const slowNov16 = createDeferred<Awaited<ReturnType<MockDataSource['getLedgerInsight']>>>();
    getLedgerInsightSpy.mockImplementation((date, signal) => {
      if (date === '2026-11-16') {
        return slowNov16.promise;
      }
      return fastMock.getLedgerInsight(date, signal);
    });

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /16\/11:/ }));
    fireEvent.click(screen.getByRole('button', { name: /23\/11:/ }));

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('8.222.000đ');
    });

    // Giả lập request 16/11 về sau
    const realNov16 = await fastMock.getLedgerInsight('2026-11-16');
    slowNov16.resolve(realNov16);

    await waitFor(() => {
      expect(screen.getByTestId('moni-insight-text')).toHaveTextContent('8.222.000đ');
    });
    expect(screen.getByTestId('moni-insight-text')).not.toHaveTextContent('7.754.000đ');
  });

  it('CTA heatmap điều hướng tới /chat?ctx=... với source "heatmap" và thông tin ô được chọn', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    const cellT7 = screen.getByRole('button', { name: /T7 · 15h–18h:/ });
    fireEvent.click(cellT7);
    fireEvent.click(screen.getByRole('button', { name: 'Hỏi Moni về biểu đồ này' }));

    const routeEl = await screen.findByTestId('chat-route');
    const url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(url.pathname).toBe('/chat');
    const ctx = decodeEntryContext(url.searchParams.get('ctx'));
    expect(ctx).toEqual({
      source: 'heatmap',
      period: 'today',
      startDate: '2026-11-01',
      endDateExclusive: '2026-12-01',
      isoWeekday: 6,
      hourStart: 15,
      hourEndExclusive: 18,
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(url.searchParams.get('q')).toBe('Khung T7 15h–18h của cửa hàng thế nào?');
  });

  it('CTA Khách hàng, Báo cáo tuần trước, AskAiBox và Hỗ trợ mở /chat đúng context (không toast)', async () => {
    const { unmount } = renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    // 1. ReportBanner -> weekly_report tuần trước (23/11 – 29/11)
    fireEvent.click(screen.getByRole('button', { name: 'Xem ngay' }));
    let routeEl = await screen.findByTestId('chat-route');
    let url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'weekly_report',
      period: 'week',
      startDate: '2026-11-23',
      endDateExclusive: '2026-11-30',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(url.searchParams.get('q')).toBe('Tóm tắt kết quả kinh doanh tuần trước giúp mình');
    unmount();

    // 2. CustomerAttentionCard -> customers
    const r2 = renderScreen();
    await waitFor(() => {
      expect(screen.getByText('48')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu nhóm khách này' }));
    routeEl = await screen.findByTestId('chat-route');
    url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'customers',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(url.searchParams.get('q')).toBe('Nhóm khách lâu chưa quay lại là những ai, nên làm gì?');
    r2.unmount();

    // 3. AskAiBox -> ledger
    const r3 = renderScreen();
    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });
    const input = screen.getByPlaceholderText('Hỏi doanh thu theo giờ, ngày, tuần,...');
    fireEvent.change(input, { target: { value: 'Giờ nào bán chạy nhất?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Gửi câu hỏi' }));
    routeEl = await screen.findByTestId('chat-route');
    url = new URL(routeEl.textContent ?? '', 'http://localhost');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual({
      source: 'ledger',
      period: 'today',
      artifactVersion: 'snap-2026-11-30-v1',
    });
    expect(url.searchParams.get('q')).toBe('Giờ nào bán chạy nhất?');
    r3.unmount();
  });

  it('chọn "Tùy chỉnh" mở CustomRangeSheet: Hủy giữ nguyên kỳ cũ, Áp dụng gọi query custom', async () => {
    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('tab', { name: 'Tùy chỉnh' }));
    expect(screen.getByText('Chọn khoảng thời gian')).toBeInTheDocument();
    expect(screen.queryByText(/Sắp ra mắt/)).not.toBeInTheDocument();

    // Hủy giữ nguyên Hôm nay
    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    expect(screen.getByRole('tab', { name: 'Hôm nay' })).toHaveAttribute('aria-selected', 'true');

    // Mở lại và Áp dụng
    fireEvent.click(screen.getByRole('tab', { name: 'Tùy chỉnh' }));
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
    });

    await waitFor(() => {
      expect(screen.getByText('Kỳ tùy chỉnh (01/10 – 30/11)')).toBeInTheDocument();
    });
    expect(screen.getByText('560.073.000đ')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: '01/10 – 30/11' })).toHaveAttribute(
      'aria-selected',
      'true'
    );
  });

  it('hiển thị trạng thái rỗng "Không có giao dịch nào" khi transactionCount = 0', async () => {
    const baseToday = await fastMock.getLedger({ period: 'today' });
    getLedgerSpy.mockResolvedValueOnce({
      ...baseToday,
      data: baseToday.data
        ? {
            ...baseToday.data,
            totals: {
              paymentValue: 0,
              transactionCount: 0,
              averagePaymentValue: null,
            },
          }
        : null,
    });

    renderScreen();

    await waitFor(() => {
      expect(screen.getByText('Doanh thu hôm nay (30/11)')).toBeInTheDocument();
    });
    expect(screen.getByText('0đ', { selector: '.text-4xl' })).toBeInTheDocument();
    expect(screen.getByText('Không có giao dịch nào')).toBeInTheDocument();
    expect(screen.getByText('Bạn chọn khung thời gian khác nhé')).toBeInTheDocument();
  });

  it('ẩn/hiện doanh thu, mở rộng số liệu và hiển thị lỗi kèm nút Thử lại khi tải thất bại', async () => {
    getLedgerSpy.mockRejectedValueOnce(new Error('Mất kết nối máy chủ'));

    renderScreen();

    await waitFor(() => {
      expect(screen.getAllByText('Mất kết nối máy chủ').length).toBeGreaterThanOrEqual(1);
    });

    const retryButtons = screen.getAllByRole('button', { name: 'Thử lại' });
    fireEvent.click(retryButtons[0]);

    await waitFor(() => {
      expect(screen.getByText('8.793.000đ', { selector: '.text-4xl' })).toBeInTheDocument();
    });

    // Ẩn / hiện doanh thu
    fireEvent.click(screen.getByLabelText('Ẩn doanh thu'));
    expect(screen.getByText('***')).toBeInTheDocument();
    expect(screen.queryByText('8.793.000đ', { selector: '.text-4xl' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByLabelText('Hiện doanh thu'));
    expect(screen.getByText('8.793.000đ', { selector: '.text-4xl' })).toBeInTheDocument();

    // Tab Mở rộng
    fireEvent.click(screen.getByText('Mở rộng'));
    expect(screen.getByText('Tổng thu')).toBeInTheDocument();
    expect(screen.getByText('Tổng chi')).toBeInTheDocument();
    expect(screen.getByText('Số GD')).toBeInTheDocument();
    expect(screen.getByText('66')).toBeInTheDocument();
  });
});
