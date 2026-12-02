import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerAccountScreen } from './PartnerAccountScreen';
import { MOCK_MERCHANT } from '@/features/partner';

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

function renderAccountScreen() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/doi-tac/tai-khoan']}>
        <Routes>
          <Route path="/doi-tac/tai-khoan" element={<PartnerAccountScreen />} />
          <Route path="/chat" element={<LocationSpy testId="chat-route" />} />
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

  it('hiển thị tiêu đề màn hình "Tài khoản" và nút Hỗ trợ trỏ tới /chat?topic=golden_hour', () => {
    renderAccountScreen();
    const headers = screen.getAllByText('Tài khoản');
    expect(headers.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: 'Hỗ trợ khách hàng' }));
    const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
    expect(chatLoc).toMatch(/^\/chat\?/);
    expect(chatLoc).toContain('topic=golden_hour');
  });

  it('hiển thị thông tin merchant mock (tên in hoa, mã đối tác, số ví, trạng thái KYB) và các liên kết đúng đích', () => {
    renderAccountScreen();

    expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
    expect(screen.getByText(MOCK_MERCHANT.role)).toBeInTheDocument();
    expect(screen.getByText(MOCK_MERCHANT.partnerCode)).toBeInTheDocument();
    expect(screen.getByText(MOCK_MERCHANT.walletNumber)).toBeInTheDocument();
    expect(screen.getAllByText('Đã duyệt').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText(MOCK_MERCHANT.supportHotline)).toBeInTheDocument();

    // Hạn mức rút tiền miễn phí links to /doi-tac/rut-tien
    const limitLink = screen.getByRole('link', { name: 'Hạn mức rút tiền miễn phí' });
    expect(limitLink).toHaveAttribute('href', '/doi-tac/rut-tien');

    // Hotline is a tel: link
    const hotlineLink = screen.getByRole('link', { name: /1900 636 652/ });
    expect(hotlineLink).toHaveAttribute('href', 'tel:1900636652');

    // Câu hỏi thường gặp & Gửi yêu cầu hỗ trợ nhanh link to /chat?topic=golden_hour
    const faqLink = screen.getByRole('link', { name: /Câu hỏi thường gặp/ });
    expect(faqLink).toHaveAttribute('href', '/chat?topic=golden_hour');

    const supportLink = screen.getByRole('link', { name: /Gửi yêu cầu hỗ trợ nhanh/ });
    expect(supportLink).toHaveAttribute('href', '/chat?topic=golden_hour');
  });

  it('hiển thị đủ 5 tiêu đề nhóm menu', () => {
    renderAccountScreen();

    expect(screen.getByText('Quản lý tài khoản')).toBeInTheDocument();
    expect(screen.getByText('Quản lý thanh toán')).toBeInTheDocument();
    expect(screen.getByText('Hồ sơ doanh nghiệp')).toBeInTheDocument();
    expect(screen.getByText('Khác')).toBeInTheDocument();
    expect(screen.getByText('Trung tâm trợ giúp')).toBeInTheDocument();
  });

  it('hiển thị badge "Mới" và các mục menu chính trong từng nhóm', () => {
    renderAccountScreen();

    const newBadges = screen.getAllByText('Mới');
    expect(newBadges.length).toBeGreaterThanOrEqual(2);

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

  it('các mục chưa có trang đích kích hoạt toast sắp ra mắt', async () => {
    renderAccountScreen();

    fireEvent.click(screen.getByText('Đăng nhập và bảo mật'));
    await waitFor(() => {
      expect(screen.getByText('Đăng nhập và bảo mật: Sắp ra mắt')).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText('Ví Trả Sau'));
    await waitFor(() => {
      expect(screen.getByText('Ví Trả Sau: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('hiển thị text "Ver-4138" và không hiển thị nhãn Dữ liệu mô phỏng ở chân trang', () => {
    renderAccountScreen();

    expect(screen.getByText('Ver-4138')).toBeInTheDocument();
    expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
  });

  it('nút nổi Moni hiển thị bong bóng và điều hướng tới /chat với topic=account_guide', () => {
    renderAccountScreen();

    expect(
      screen.getByText('Hướng dẫn quản lý cửa hàng, phân quyền và liên kết tài khoản')
    ).toBeInTheDocument();
    const floatingBtn = screen.getByRole('link', { name: 'Mở chat với Moni AI' });
    expect(floatingBtn).toHaveAttribute('href', expect.stringContaining('topic=account_guide'));
    fireEvent.click(floatingBtn);
    const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
    expect(chatLoc).toMatch(/^\/chat\?ctx=/);
    expect(new URL(chatLoc, 'http://localhost').searchParams.get('topic')).toBe('account_guide');
  });
});
