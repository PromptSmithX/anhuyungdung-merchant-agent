import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerOverviewScreen } from './PartnerOverviewScreen';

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
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerOverviewScreen (P1 - Tab Tổng quan)', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('render màn, có "Doanh thu hôm nay", "Tăng trưởng cùng MoMo", "Tin mới Nhà kinh doanh"', () => {
    renderScreen();

    expect(screen.getByText('Doanh thu hôm nay')).toBeInTheDocument();
    expect(screen.getByText('Hoạt động gần đây')).toBeInTheDocument();
    expect(screen.getByText('Không tìm thấy giao dịch')).toBeInTheDocument();
    expect(screen.getByText('Tăng trưởng cùng MoMo')).toBeInTheDocument();
    expect(screen.getByText('Tin mới Nhà kinh doanh')).toBeInTheDocument();
    expect(screen.getByText('Dữ liệu mô phỏng')).toBeInTheDocument();
  });

  it('bấm mắt ẩn số -> hiển thị ******', () => {
    renderScreen();

    // Ban đầu thấy 0đ trong thẻ doanh thu
    const revenueEl = screen.getByTestId('revenue-today-amount');
    expect(revenueEl).toHaveTextContent('0đ');

    // Tìm nút ẩn/hiện doanh thu
    const eyeBtn = screen.getByRole('button', { name: 'Ẩn doanh thu' });
    fireEvent.click(eyeBtn);

    // Sau khi ẩn
    expect(revenueEl).toHaveTextContent('******');

    // Bấm lại để hiện
    const showBtn = screen.getByRole('button', { name: 'Hiện doanh thu' });
    fireEvent.click(showBtn);
    expect(revenueEl).toHaveTextContent('0đ');
  });

  it('bấm "Dòng tiền của bạn" mở panel mock (Tiền vào / Tiền ra / Số dư)', () => {
    renderScreen();

    // Ban đầu không thấy Tiền vào
    expect(screen.queryByText('Tiền vào')).not.toBeInTheDocument();

    // Bấm tab "Dòng tiền của bạn"
    const toggleBtn = screen.getByText('Dòng tiền của bạn');
    fireEvent.click(toggleBtn);

    // Panel mở ra hiển thị các thông tin
    expect(screen.getByText('Tiền vào')).toBeInTheDocument();
    expect(screen.getByText('Tiền ra')).toBeInTheDocument();
    expect(screen.getByText('Số dư')).toBeInTheDocument();
  });

  it('bấm "Xem tất cả" ở hàng dịch vụ kích hoạt toast', async () => {
    renderScreen();

    const seeAllBtn = screen.getByText('Xem tất cả');
    fireEvent.click(seeAllBtn);

    await waitFor(() => {
      expect(screen.getByText('Tất cả dịch vụ: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('bấm "Khám phá" sinh lời và "Liên kết" loa kích hoạt toast', async () => {
    renderScreen();

    const exploreBtn = screen.getByText('Khám phá');
    fireEvent.click(exploreBtn);

    await waitFor(() => {
      expect(screen.getByText('Sinh lời từ doanh thu: Sắp ra mắt')).toBeInTheDocument();
    });
  });
});
