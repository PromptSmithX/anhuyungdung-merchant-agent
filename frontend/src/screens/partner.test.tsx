import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, act } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { router } from '@/app/router';
import { HomeScreen } from './HomeScreen';
import { PartnerSplashScreen } from './PartnerSplashScreen';
import { PartnerOverviewScreen } from './PartnerOverviewScreen';
import { PartnerLedgerScreen } from './PartnerLedgerScreen';
import { PartnerWithdrawScreen } from './PartnerWithdrawScreen';
import { PartnerFinanceScreen } from './PartnerFinanceScreen';
import { PartnerCommunityScreen } from './PartnerCommunityScreen';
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
          <Route path="/doi-tac/rut-tien" element={<PartnerWithdrawScreen />} />
          <Route path="/doi-tac/tai-chinh" element={<PartnerFinanceScreen />} />
          <Route path="/doi-tac/cong-dong" element={<PartnerCommunityScreen />} />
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

  it('router khai báo đầy đủ các route mới /doi-tac/rut-tien và /doi-tac/cong-dong và render được', () => {
    const paths = router.routes.map((r) => r.path);
    expect(paths).toContain('/doi-tac/rut-tien');
    expect(paths).toContain('/doi-tac/cong-dong');

    renderWithRouter('/doi-tac/rut-tien');
    expect(screen.getByRole('heading', { name: 'Nạp/Rút', level: 1 })).toBeInTheDocument();
    cleanup();

    renderWithRouter('/doi-tac/cong-dong');
    expect(screen.getByRole('heading', { name: 'Cộng đồng', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Cộng đồng Kinh Doanh Hiệu Quả')).toBeInTheDocument();
  });

  it('trang chủ có ô "Đối tác MoMo" (kèm badge Moni AI) trong lưới, có "Ví tiện ích" ở hàng trên và không còn "Data 4G/5G"', () => {
    renderWithRouter('/');

    expect(screen.getByText('Đối tác MoMo')).toBeInTheDocument();
    expect(screen.getByText('Moni AI')).toBeInTheDocument();
    expect(screen.getByText('Ví tiện ích')).toBeInTheDocument();
    expect(screen.queryByText('Data 4G/5G')).not.toBeInTheDocument();
    expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    expect(screen.queryByTestId('moni-floating-host')).not.toBeInTheDocument();
  });

  it('bấm "Đối tác MoMo" tới màn splash và splash chuyển tiếp sang tổng quan (fake timers)', () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });

    renderWithRouter('/');

    const partnerTile = screen.getByText('Đối tác MoMo');
    fireEvent.click(partnerTile);

    expect(screen.getByText('Nền tảng quản lý kinh doanh & tài chính toàn diện')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(900);
    });

    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
    expect(screen.getByText('Tổng quan đối tác')).toBeInTheDocument();
  });

  it('thanh tab đối tác hiển thị đúng 5 mục theo thứ tự prototype và có badge "Mới" ở tab Tài chính', () => {
    renderWithRouter('/doi-tac/tong-quan');

    const nav = screen.getByRole('navigation', { name: 'Thanh điều hướng' });
    const links = Array.from(nav.querySelectorAll('a'));
    expect(links.map((a) => a.textContent?.replace('Mới', '').trim())).toEqual([
      'Tổng quan',
      'Sổ thu chi',
      'Tài chính',
      'Cộng đồng',
      'Tài khoản',
    ]);

    const badgeElements = screen.getAllByText('Mới');
    expect(badgeElements.length).toBeGreaterThanOrEqual(1);
  });

  it('bấm tab "Cộng đồng" điều hướng tới /doi-tac/cong-dong', () => {
    renderWithRouter('/doi-tac/tong-quan');

    const communityTab = screen.getByText('Cộng đồng');
    fireEvent.click(communityTab);

    expect(screen.getByRole('heading', { name: 'Cộng đồng', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Cộng đồng Kinh Doanh Hiệu Quả')).toBeInTheDocument();
  });

  it('chuyển tab đổi giao diện và tiêu đề header tương ứng', () => {
    renderWithRouter('/doi-tac/tong-quan');

    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Sổ thu chi'));
    expect(screen.getByRole('heading', { name: 'Sổ thu chi', level: 1 })).toBeInTheDocument();

    fireEvent.click(screen.getByText('Tài chính'));
    expect(screen.getByRole('heading', { name: 'Hỗ trợ tài chính', level: 1 })).toBeInTheDocument();
    expect(screen.getByText(/đang có những đặc quyền sau:/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Cộng đồng'));
    expect(screen.getByRole('heading', { name: 'Cộng đồng', level: 1 })).toBeInTheDocument();

    fireEvent.click(screen.getByText('Tài khoản'));
    expect(screen.getByRole('heading', { name: 'Tài khoản', level: 1 })).toBeInTheDocument();
  });
});
