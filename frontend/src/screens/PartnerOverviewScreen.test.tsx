import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerOverviewScreen } from './PartnerOverviewScreen';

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

function renderScreen() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/doi-tac/tong-quan']}>
        <Routes>
          <Route path="/doi-tac/tong-quan" element={<PartnerOverviewScreen />} />
          <Route path="/doi-tac/so-thu-chi" element={<div data-testid="ledger-route">Sổ thu chi</div>} />
          <Route path="/chat" element={<ChatLocationSpy />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerOverviewScreen (Tổng quan tích hợp dữ liệu P0)', () => {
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
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('hiển thị doanh thu 8.793.000đ, 66 giao dịch, thẻ Moni AI, hoạt động gần đây và Trợ thủ tài chính từ fixture', async () => {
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

    // Portlet Rút tiền & Khoản dự phòng tĩnh
    expect(screen.getByText('Rút tiền về ngân hàng')).toBeInTheDocument();
    expect(screen.getByText('Khoản dự phòng kinh doanh')).toBeInTheDocument();

    // Hoạt động gần đây hiển thị giao dịch thật từ fixture
    expect(screen.getByText('19:59 · Hôm nay')).toBeInTheDocument();
    expect(screen.getByText('+91.000đ')).toBeInTheDocument();

    // Trợ thủ tài chính có wording trung tính khi tháng 11 giảm 6,3%
    expect(screen.getByTestId('finance-assistant-summary')).toHaveTextContent(
      'Doanh thu tháng 11 là 270.883.000đ, giảm 6,3% so với tháng trước'
    );
  });

  it('bấm mắt ẩn số -> hiển thị •••••••• và bấm lại để hiện', async () => {
    renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ẩn doanh thu' }));
    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('••••••••');

    fireEvent.click(screen.getByRole('button', { name: 'Hiện doanh thu' }));
    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
  });

  it('bấm CTA MoniInsightCard điều hướng tới /chat?ctx=...&q=...', async () => {
    renderScreen();

    const cta = await screen.findByRole(
      'button',
      { name: 'Khám phá cùng Moni →' },
      { timeout: 5000 }
    );
    fireEvent.click(cta);

    const routeEl = await screen.findByTestId('chat-route');
    expect(routeEl.textContent).toMatch(/^\/chat\?ctx=.*&q=/);
    expect(decodeURIComponent(routeEl.textContent ?? '')).toContain('9h–12h'); // v2 fixture: golden-hour insight
  });

  it('bấm "Hỏi Moni phân tích" ở Trợ thủ tài chính điều hướng tới /chat?ctx=...&q=...', async () => {
    renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    fireEvent.click(screen.getByRole('button', { name: /Hỏi Moni phân tích/ }));
    const routeEl = await screen.findByTestId('chat-route');
    expect(routeEl.textContent).toMatch(/^\/chat\?ctx=.*&q=/);
  });

  it('bấm "Xem tất cả" ở hàng dịch vụ kích hoạt toast, bấm "Xem tất cả" ở Hoạt động gần đây sang /doi-tac/so-thu-chi', async () => {
    renderScreen();

    await waitFor(
      () => {
        expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
      },
      { timeout: 5000 }
    );

    fireEvent.click(screen.getByRole('button', { name: 'Xem tất cả' }));
    await waitFor(() => {
      expect(screen.getByText('Tất cả dịch vụ: Sắp ra mắt')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('link', { name: 'Xem tất cả' }));
    expect(await screen.findByTestId('ledger-route')).toBeInTheDocument();
  });
});
