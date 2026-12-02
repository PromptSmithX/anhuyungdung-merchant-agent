import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { dataSource } from '@/data';
import overviewFixture from '@/data/mock/fixtures/merchant-api/overview.json';
import { MONI_ONBOARDING_SEEN_KEY } from '@/features/partner';
import { PartnerOverviewScreen } from './PartnerOverviewScreen';

function LocationSpy({ testId }: { testId: string }) {
  const loc = useLocation();
  return <div data-testid={testId}>{`${loc.pathname}${loc.search}`}</div>;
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

function renderScreen() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/doi-tac/tong-quan']}>
        <Routes>
          <Route path="/doi-tac/tong-quan" element={<PartnerOverviewScreen />} />
          <Route path="/doi-tac/so-thu-chi" element={<div data-testid="ledger-route">Sổ thu chi</div>} />
          <Route path="/doi-tac/rut-tien" element={<LocationSpy testId="withdraw-route" />} />
          <Route path="/doi-tac/tai-chinh" element={<LocationSpy testId="finance-route" />} />
          <Route path="/doi-tac/cong-dong" element={<LocationSpy testId="community-route" />} />
          <Route path="/chat" element={<LocationSpy testId="chat-route" />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerOverviewScreen (Tổng quan v2)', () => {
  beforeEach(() => {
    vi.useRealTimers();
    localStorage.clear();
    localStorage.setItem(MONI_ONBOARDING_SEEN_KEY, '1');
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
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('hiển thị doanh thu 8.793.000đ, 66 giao dịch, thẻ Moni AI, 3 giao dịch gần đây và Trợ thủ tài chính từ fixture', async () => {
    renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    expect(screen.getByTestId('revenue-today-count')).toHaveTextContent('66');
    expect(screen.getByTestId('overview-snapshot-label')).toHaveTextContent(
      'Dữ liệu mô phỏng · đến 30/11/2026'
    );

    // Thẻ Moni AI
    expect(screen.getByTestId('moni-insight-card')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Khám phá cùng Moni →' })
    ).toBeInTheDocument();

    // Portlet Rút tiền & Khoản dự phòng
    expect(screen.getByText('Rút tiền về ngân hàng')).toBeInTheDocument();
    expect(screen.getByText('Khoản dự phòng kinh doanh')).toBeInTheDocument();

    // Hoạt động gần đây hiển thị 3 giao dịch đầu và ẩn giao dịch thứ 10
    expect(screen.getByText('19:59 · Hôm nay')).toBeInTheDocument();
    expect(screen.getByText('+91.000đ')).toBeInTheDocument();
    expect(screen.queryByText('18:30 · Hôm nay')).not.toBeInTheDocument();

    // Trợ thủ tài chính có wording trung tính khi tháng 11 giảm 6,3%
    expect(screen.getByTestId('finance-assistant-summary')).toHaveTextContent(
      'Doanh thu tháng 11 là 270.883.000đ, giảm 6,3% so với tháng trước'
    );
  });

  it('bấm mắt ẩn số -> hiển thị •••••••• mà không điều hướng, bấm thẻ Doanh thu -> /doi-tac/so-thu-chi', async () => {
    renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ẩn doanh thu' }));
    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('••••••••');
    expect(screen.queryByTestId('ledger-route')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hiện doanh thu' }));
    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');

    fireEvent.click(screen.getByTestId('revenue-today-card'));
    expect(await screen.findByTestId('ledger-route')).toBeInTheDocument();
  });

  it('bấm CTA MoniInsightCard điều hướng tới /chat với topic=golden_hour', async () => {
    renderScreen();

    const cta = await screen.findByRole(
      'button',
      { name: 'Khám phá cùng Moni →' },
      { timeout: 5000 }
    );
    fireEvent.click(cta);

    const routeEl = await screen.findByTestId('chat-route');
    expect(routeEl.textContent).toMatch(/^\/chat\?ctx=.*&q=.*topic=golden_hour/);
    expect(decodeURIComponent(routeEl.textContent ?? '')).toContain('9h–12h');
  });

  it('bấm "Hỏi Moni phân tích" và icon hỗ trợ header điều hướng tới /chat với topic=golden_hour', async () => {
    const { unmount } = renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    fireEvent.click(screen.getByRole('button', { name: /Hỏi Moni phân tích/ }));
    const routeEl = await screen.findByTestId('chat-route');
    expect(routeEl.textContent).toContain('topic=golden_hour');
    const querySearch = routeEl.textContent?.split('?')[1] ?? '';
    expect(new URLSearchParams(querySearch).get('q')).toBe(
      'Phân tích doanh thu các tháng gần đây giúp chị nhé!'
    );

    unmount();
    renderScreen();
    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );
    fireEvent.click(screen.getByRole('button', { name: 'Hỗ trợ khách hàng' }));
    const supportRouteEl = await screen.findByTestId('chat-route');
    expect(supportRouteEl.textContent).toContain('topic=golden_hour');
  });

  it('Hoạt động gần đây: Xem thêm / Thu gọn và link "Xem tất cả" -> /doi-tac/so-thu-chi', async () => {
    renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    expect(screen.queryByText('18:30 · Hôm nay')).not.toBeInTheDocument();

    const seeMoreButtons = screen.getAllByRole('button', { name: 'Xem thêm' });
    fireEvent.click(seeMoreButtons[0]);
    expect(screen.getByText('18:30 · Hôm nay')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thu gọn' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Thu gọn' }));
    expect(screen.queryByText('18:30 · Hôm nay')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: 'Xem tất cả' }));
    expect(await screen.findByTestId('ledger-route')).toBeInTheDocument();
  });

  it('Rút tiền về ngân hàng: header điều hướng tới /doi-tac/rut-tien', async () => {
    renderScreen();
    fireEvent.click(screen.getByRole('button', { name: /Rút tiền về ngân hàng/ }));
    expect(await screen.findByTestId('withdraw-route')).toHaveTextContent(/^\/doi-tac\/rut-tien$/);
  });

  it.each([
    { name: /Từ Ví MoMo/, source: 'vi-momo' },
    { name: /Từ Túi Thần Tài/, source: 'tui-than-tai' },
  ])('Rút tiền về ngân hàng: chọn nguồn $source điều hướng đúng URL', async ({ name, source }) => {
    renderScreen();
    fireEvent.click(screen.getByRole('button', { name }));
    expect((await screen.findByTestId('withdraw-route')).textContent).toBe(
      `/doi-tac/rut-tien?source=${source}`
    );
  });

  it('Tăng trưởng cùng MoMo, Khoản dự phòng và Tin mới Nhà kinh doanh điều hướng đúng module', async () => {
    const r1 = renderScreen();
    fireEvent.click(screen.getByRole('button', { name: /Trải nghiệm ngay/ }));
    expect(await screen.findByTestId('finance-route')).toHaveTextContent('/doi-tac/tai-chinh');
    r1.unmount();

    const r2 = renderScreen();
    fireEvent.click(screen.getByRole('button', { name: /Thêm doanh thu/ }));
    expect(await screen.findByTestId('finance-route')).toHaveTextContent('/doi-tac/tai-chinh');
    r2.unmount();

    const r3 = renderScreen();
    fireEvent.click(screen.getByRole('button', { name: /Khoản dự phòng kinh doanh/ }));
    expect(await screen.findByTestId('finance-route')).toHaveTextContent('/doi-tac/tai-chinh');
    r3.unmount();

    renderScreen();
    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );
    const seeMoreButtons = screen.getAllByRole('button', { name: 'Xem thêm' });
    fireEvent.click(seeMoreButtons[seeMoreButtons.length - 1]);
    expect(await screen.findByTestId('community-route')).toHaveTextContent('/doi-tac/cong-dong');
  });

  it('Toast "{feature} — Sắp ra mắt" hiển thị, có nút đóng và tự ẩn sau 2.5s', async () => {
    renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    vi.useFakeTimers();

    fireEvent.click(screen.getByRole('button', { name: 'Xem tất cả' }));
    expect(screen.getByText('Xem tất cả — Sắp ra mắt')).toBeInTheDocument();

    // Tự ẩn sau 2.5s
    act(() => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.queryByText('Xem tất cả — Sắp ra mắt')).not.toBeInTheDocument();

    // Kiểm tra nút đóng trên toast với banner Liên kết Loa & Giới thiệu ngay
    fireEvent.click(screen.getByRole('button', { name: /Giới thiệu ngay/ }));
    expect(screen.getByText('Giới thiệu Loa MoMo — Sắp ra mắt')).toBeInTheDocument();
    const toastStatus = screen.getByText('Giới thiệu Loa MoMo — Sắp ra mắt').closest('li');
    const closeBtn = toastStatus?.querySelector('button');
    expect(closeBtn).toBeTruthy();
    if (closeBtn) fireEvent.click(closeBtn);
    expect(screen.queryByText('Giới thiệu Loa MoMo — Sắp ra mắt')).not.toBeInTheDocument();
  });

  it('Onboarding tự mở lần đầu, không tự mở lần sau, mở lại ở slide 1 khi bấm sparkle, tiến trình CTA và highlight Moni card', async () => {
    localStorage.clear();

    const first = renderScreen();
    expect(screen.getByRole('dialog', { name: 'Khám phá Moni AI' })).toBeInTheDocument();
    expect(localStorage.getItem(MONI_ONBOARDING_SEEN_KEY)).toBe('1');

    // Đợi dữ liệu load để slide 1 & 2 có dữ liệu thật
    await waitFor(
      () => {
        expect(screen.getByText('Khung giờ 9h–12h')).toBeInTheDocument();
      },
      { timeout: 5000 }
    );

    // Đóng bằng nút X -> không highlight Moni card
    fireEvent.click(screen.getByRole('button', { name: 'Đóng giới thiệu' }));
    expect(screen.queryByRole('dialog', { name: 'Khám phá Moni AI' })).not.toBeInTheDocument();
    expect(screen.getByTestId('moni-insight-card')).not.toHaveAttribute('data-highlighted', 'true');

    // Mount lại -> không tự mở nữa
    first.unmount();
    renderScreen();
    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );
    expect(screen.queryByRole('dialog', { name: 'Khám phá Moni AI' })).not.toBeInTheDocument();

    // Bấm nút sparkle trên header -> mở lại ở slide 1
    fireEvent.click(screen.getByRole('button', { name: 'Xem lại giới thiệu Moni AI' }));
    expect(screen.getByRole('dialog', { name: 'Khám phá Moni AI' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bước 1' })).toHaveAttribute('aria-pressed', 'true');

    // Tiến qua 3 slide bằng CTA
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(screen.getByRole('button', { name: 'Bước 2' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(screen.getByRole('button', { name: 'Bước 3' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Khám phá Moni ngay' }));
    expect(screen.queryByRole('dialog', { name: 'Khám phá Moni AI' })).not.toBeInTheDocument();
    expect(screen.getByTestId('moni-insight-card')).toHaveAttribute('data-highlighted', 'true');
  });

  it('Onboarding hiển thị biến thể trung tính không số khi goldenHour và customers là null', async () => {
    localStorage.clear();
    vi.spyOn(dataSource, 'getOverview').mockResolvedValueOnce({
      ...(overviewFixture as unknown as Awaited<ReturnType<typeof dataSource.getOverview>>),
      data: {
        ...overviewFixture.data,
        goldenHour: null,
        customers: null,
      },
    } as Awaited<ReturnType<typeof dataSource.getOverview>>);

    renderScreen();
    expect(screen.getByRole('dialog', { name: 'Khám phá Moni AI' })).toBeInTheDocument();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    expect(screen.getByText('Moni theo dõi khung giờ kinh doanh mỗi ngày')).toBeInTheDocument();
    expect(screen.queryByTestId('golden-hour-growth-badge')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(screen.queryByTestId('onboarding-customers-numbers')).not.toBeInTheDocument();
  });

  it('nút nổi Moni hiển thị bong bóng mặc định và điều hướng tới /chat với topic=golden_hour', async () => {
    renderScreen();
    expect(screen.getByText('Hỏi Moni về cửa hàng nhé!')).toBeInTheDocument();
    expect(screen.queryByText('Dữ liệu mô phỏng')).not.toBeInTheDocument();
    const floatingBtn = screen.getByRole('link', { name: 'Mở chat với Moni AI' });
    expect(floatingBtn).toHaveAttribute('href', expect.stringContaining('topic=golden_hour'));
    fireEvent.click(floatingBtn);
    const routeEl = await screen.findByTestId('chat-route');
    expect(routeEl.textContent).toMatch(/^\/chat\?ctx=.*topic=golden_hour/);
  });
});
