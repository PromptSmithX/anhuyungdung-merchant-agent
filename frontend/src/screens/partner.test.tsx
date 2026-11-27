import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { HomeScreen } from './HomeScreen';
import { PartnerSplashScreen } from './PartnerSplashScreen';
import { PartnerOverviewScreen } from './PartnerOverviewScreen';
import { PartnerLedgerScreen } from './PartnerLedgerScreen';
import { PartnerFinanceScreen } from './PartnerFinanceScreen';
import { PartnerAccountScreen } from './PartnerAccountScreen';
import { MOCK_MERCHANT } from '@/features/partner';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

function renderWithRouter(initialRoute = '/') {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>
        <Routes>
          <Route path="/" element={<HomeScreen />} />
          <Route path="/doi-tac" element={<PartnerSplashScreen />} />
          <Route path="/doi-tac/tong-quan" element={<PartnerOverviewScreen />} />
          <Route path="/doi-tac/so-thu-chi" element={<PartnerLedgerScreen />} />
          <Route path="/doi-tac/tai-chinh" element={<PartnerFinanceScreen />} />
          <Route path="/doi-tac/tai-khoan" element={<PartnerAccountScreen />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Miniapp Đối tác MoMo — Shell, Routes, Home tile', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it('trang chủ có ô "Đối tác MoMo" và không còn "Ví tiện ích"', () => {
    renderWithRouter('/');

    expect(screen.getByText('Đối tác MoMo')).toBeInTheDocument();
    expect(screen.queryByText('Ví tiện ích')).not.toBeInTheDocument();
  });

  it('bấm "Đối tác MoMo" tới màn splash và splash chuyển tiếp sang tổng quan (fake timers)', () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    renderWithRouter('/');

    // Bấm nút Đối tác MoMo ở TopActions
    const partnerTile = screen.getByText('Đối tác MoMo');
    fireEvent.click(partnerTile);

    // Màn splash hiển thị
    expect(screen.getByText('Nền tảng quản lý kinh doanh & tài chính toàn diện')).toBeInTheDocument();

    // Tua qua thời gian chuyển tiếp ~800ms
    act(() => {
      vi.advanceTimersByTime(900);
    });

    // Đã chuyển sang màn Tổng quan
    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
    expect(screen.getByText('Tổng quan đối tác')).toBeInTheDocument();
  });

  it('thanh tab đối tác hiển thị đúng 5 mục và có badge "Mới" ở tab Tài chính', () => {
    renderWithRouter('/doi-tac/tong-quan');

    expect(screen.getByText('Tổng quan')).toBeInTheDocument();
    expect(screen.getByText('Sổ thu chi')).toBeInTheDocument();
    expect(screen.getByText('Tài chính')).toBeInTheDocument();
    expect(screen.getByText('Cộng đồng')).toBeInTheDocument();
    expect(screen.getByText('Tài khoản')).toBeInTheDocument();

    // Badge "Mới" cam dạng pill xuất hiện ở thanh tab
    const badgeElements = screen.getAllByText('Mới');
    expect(badgeElements.length).toBeGreaterThanOrEqual(1);
  });

  it('bấm tab "Cộng đồng" không điều hướng và hiển thị toast "Cộng đồng: Sắp ra mắt"', async () => {
    renderWithRouter('/doi-tac/tong-quan');

    const communityTab = screen.getByText('Cộng đồng');
    fireEvent.click(communityTab);

    // Toast hiển thị trong frame
    await waitFor(() => {
      expect(screen.getByText('Cộng đồng: Sắp ra mắt')).toBeInTheDocument();
    });

    // Vẫn ở màn Tổng quan
    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
    expect(screen.getByText('Tổng quan đối tác')).toBeInTheDocument();
  });

  it('chuyển tab đổi giao diện và tiêu đề header tương ứng', () => {
    renderWithRouter('/doi-tac/tong-quan');

    // Ban đầu ở Tổng quan: header merchant hiển thị tên chủ
    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();

    // Chuyển sang tab Sổ thu chi
    fireEvent.click(screen.getByText('Sổ thu chi'));
    expect(screen.getByRole('heading', { name: 'Sổ thu chi', level: 1 })).toBeInTheDocument();

    // Chuyển sang tab Tài chính
    fireEvent.click(screen.getByText('Tài chính'));
    expect(screen.getByRole('heading', { name: 'Hỗ trợ tài chính', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/đang có những đặc quyền sau:/)).toBeInTheDocument();

    // Chuyển sang tab Tài khoản
    fireEvent.click(screen.getByText('Tài khoản'));
    expect(screen.getByRole('heading', { name: 'Tài khoản', level: 1 })).toBeInTheDocument();
  });
});
