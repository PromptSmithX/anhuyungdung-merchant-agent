import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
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

function renderAccountScreen() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/doi-tac/tai-khoan']}>
        <Routes>
          <Route path="/doi-tac/tai-khoan" element={<PartnerAccountScreen />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerAccountScreen — Tab Tài khoản Đối tác MoMo', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('hiển thị tiêu đề màn hình "Tài khoản" trên header', () => {
    renderAccountScreen();
    // Tiêu đề header
    const headers = screen.getAllByText('Tài khoản');
    expect(headers.length).toBeGreaterThanOrEqual(1);
  });

  it('hiển thị thông tin merchant mock (tên in hoa, mã đối tác, số ví, trạng thái KYB)', () => {
    renderAccountScreen();

    // Tên thương nhân
    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
    // Vai trò
    expect(screen.getByText(MOCK_MERCHANT.role)).toBeInTheDocument();
    // Mã đối tác
    expect(screen.getByText(MOCK_MERCHANT.partnerCode)).toBeInTheDocument();
    // Số ví
    expect(screen.getByText(MOCK_MERCHANT.walletNumber)).toBeInTheDocument();
    // Trạng thái KYB "Đã duyệt"
    expect(screen.getByText('Đã duyệt')).toBeInTheDocument();
    // Số hotline hỗ trợ
    expect(screen.getByText(MOCK_MERCHANT.supportHotline)).toBeInTheDocument();
  });

  it('hiển thị đủ 5 tiêu đề nhóm menu', () => {
    renderAccountScreen();

    expect(screen.getByText('Quản lý tài khoản')).toBeInTheDocument();
    expect(screen.getByText('Quản lý thanh toán')).toBeInTheDocument();
    expect(screen.getByText('Hồ sơ doanh nghiệp')).toBeInTheDocument();
    expect(screen.getByText('Khác')).toBeInTheDocument();
    expect(screen.getByText('Trung tâm trợ giúp')).toBeInTheDocument();
  });

  it('hiển thị chip "Hạn mức tạm thời" và badge "Mới"', () => {
    renderAccountScreen();

    expect(screen.getByText('Hạn mức tạm thời')).toBeInTheDocument();
    const newBadges = screen.getAllByText('Mới');
    expect(newBadges.length).toBeGreaterThanOrEqual(2); // Ở "Thanh toán quốc tế" và "Trung tâm thuế"
  });

  it('hiển thị các mục menu chính trong từng nhóm', () => {
    renderAccountScreen();

    expect(screen.getByText('Đăng nhập và bảo mật')).toBeInTheDocument();
    expect(screen.getByText('Quản lý cửa hàng')).toBeInTheDocument();
    expect(screen.getByText('Ví Trả Sau')).toBeInTheDocument();
    expect(screen.getByText('Thanh toán quốc tế')).toBeInTheDocument();
    expect(screen.getByText('Trung tâm thuế')).toBeInTheDocument();
    expect(screen.getByText('Quản lý tài khoản nhân viên')).toBeInTheDocument();
    expect(screen.getByText('Cài đặt nhận tiền')).toBeInTheDocument();
    expect(screen.getByText('Quản lý thông báo')).toBeInTheDocument();
    expect(screen.getByText('Câu hỏi thường gặp')).toBeInTheDocument();
    expect(screen.getByText('Gửi yêu cầu hỗ trợ nhanh')).toBeInTheDocument();
    expect(screen.getByText('Lịch sử yêu cầu hỗ trợ')).toBeInTheDocument();
  });

  it('bấm một hàng menu kích hoạt toast sắp ra mắt "...: Sắp ra mắt"', async () => {
    renderAccountScreen();

    const row = screen.getByText('Đăng nhập và bảo mật');
    fireEvent.click(row);

    await waitFor(() => {
      expect(screen.getByText('Đăng nhập và bảo mật: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('bấm hàng "Ví Trả Sau" kích hoạt toast "Ví Trả Sau: Sắp ra mắt"', async () => {
    renderAccountScreen();

    const row = screen.getByText('Ví Trả Sau');
    fireEvent.click(row);

    await waitFor(() => {
      expect(screen.getByText('Ví Trả Sau: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('bấm vào hạn mức rút tiền hiển thị toast sắp ra mắt', async () => {
    renderAccountScreen();

    const limitRow = screen.getByLabelText('Hạn mức rút tiền miễn phí');
    fireEvent.click(limitRow);

    await waitFor(() => {
      expect(screen.getByText('Hạn mức rút tiền miễn phí: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('hiển thị text "Ver-4133" và SimulatedDataBadge ở chân trang', () => {
    renderAccountScreen();

    expect(screen.getByText('Ver-4133')).toBeInTheDocument();
    expect(screen.getByText('Dữ liệu mô phỏng')).toBeInTheDocument();
  });
});
