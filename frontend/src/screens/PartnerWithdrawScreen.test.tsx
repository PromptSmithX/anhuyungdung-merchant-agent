import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerWithdrawScreen } from './PartnerWithdrawScreen';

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

function renderWithdrawScreen(initialEntry = '/doi-tac/rut-tien') {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/doi-tac/rut-tien" element={<PartnerWithdrawScreen />} />
          <Route
            path="/doi-tac/tong-quan"
            element={<LocationSpy testId="overview-route" />}
          />
          <Route path="/chat" element={<LocationSpy testId="chat-route" />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerWithdrawScreen (/doi-tac/rut-tien)', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('hiển thị header Nạp/Rút, các hàng tĩnh và nút Hỗ trợ tới chat golden_hour', () => {
    renderWithdrawScreen();

    expect(screen.getByRole('heading', { name: 'Nạp/Rút', level: 1 })).toBeInTheDocument();
    expect(screen.getByText('Về tài khoản ngân hàng')).toBeInTheDocument();
    expect(screen.getByText('Vietcombank •••• 4829')).toBeInTheDocument();
    expect(screen.getByText('Miễn phí')).toBeInTheDocument();
    expect(screen.getByText('Chuyển tiền ngân hàng')).toBeInTheDocument();
    expect(screen.getByText('Biểu phí')).toBeInTheDocument();
    expect(screen.getByText('PCI DSS')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Hỗ trợ khách hàng' }));
    const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
    expect(chatLoc).toMatch(/^\/chat\?/);
    expect(chatLoc).toContain('topic=golden_hour');
  });

  it('nút Quay lại điều hướng về /doi-tac/tong-quan', () => {
    renderWithdrawScreen();

    fireEvent.click(screen.getByRole('button', { name: 'Quay lại' }));
    expect(screen.getByTestId('overview-route')).toHaveTextContent('/doi-tac/tong-quan');
  });

  it('mặc định chọn Ví MoMo (3.250.000đ) và preselect Túi Thần Tài (15.200.000đ) khi có ?source=tui-than-tai', () => {
    renderWithdrawScreen('/doi-tac/rut-tien');

    const momoRadio = screen.getByRole('radio', { name: /Ví MoMo/ });
    const pocketRadio = screen.getByRole('radio', { name: /Túi Thần Tài/ });

    expect(momoRadio).toHaveAttribute('aria-checked', 'true');
    expect(momoRadio).toHaveClass('border-brand', 'bg-brand-soft');
    expect(screen.getByTestId('source-check-vi-momo')).toBeInTheDocument();
    expect(pocketRadio).toHaveAttribute('aria-checked', 'false');
    expect(screen.getByText('3.250.000đ')).toBeInTheDocument();
    expect(screen.getByText('15.200.000đ')).toBeInTheDocument();

    cleanup();

    renderWithdrawScreen('/doi-tac/rut-tien?source=tui-than-tai');
    const pocketSelected = screen.getByRole('radio', { name: /Túi Thần Tài/ });
    expect(pocketSelected).toHaveAttribute('aria-checked', 'true');
    expect(pocketSelected).toHaveClass('border-brand', 'bg-brand-soft');
    expect(screen.getByTestId('source-check-tui-than-tai')).toBeInTheDocument();
  });

  it('định dạng số tiền khi nhập, hiện nút xoá (✕), hỗ trợ chip chọn nhanh và Rút tất cả', () => {
    renderWithdrawScreen();

    const input = screen.getByLabelText('Số tiền cần rút') as HTMLInputElement;
    const submitBtn = screen.getByRole('button', { name: /^Rút tiền$/ });
    expect(submitBtn).toBeDisabled();

    // Nhập chữ số -> format thành 1.000.000đ
    fireEvent.change(input, { target: { value: '1000000' } });
    expect(input.value).toBe('1.000.000đ');
    expect(submitBtn).not.toBeDisabled();

    // Nút xoá xuất hiện và xoá về rỗng
    const clearBtn = screen.getByRole('button', { name: 'Xóa số tiền' });
    fireEvent.click(clearBtn);
    expect(input.value).toBe('');
    expect(submitBtn).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Xóa số tiền' })).not.toBeInTheDocument();

    // Quick amounts
    fireEvent.click(screen.getByRole('button', { name: '500.000đ' }));
    expect(input.value).toBe('500.000đ');

    fireEvent.click(screen.getByRole('button', { name: '2.000.000đ' }));
    expect(input.value).toBe('2.000.000đ');

    // Rút tất cả điền số dư nguồn đang chọn
    fireEvent.click(screen.getByRole('button', { name: 'Rút tất cả' }));
    expect(input.value).toBe('3.250.000đ');

    // Đổi nguồn sang Túi Thần Tài -> Rút tất cả điền 15.200.000đ
    fireEvent.click(screen.getByRole('radio', { name: /Túi Thần Tài/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Rút tất cả' }));
    expect(input.value).toBe('15.200.000đ');
  });

  it('báo lỗi vượt quá số dư khả dụng và vô hiệu hoá nút submit ở chế độ Rút', () => {
    renderWithdrawScreen();

    const input = screen.getByLabelText('Số tiền cần rút') as HTMLInputElement;
    const submitBtn = screen.getByRole('button', { name: /^Rút tiền$/ });

    fireEvent.change(input, { target: { value: '5000000' } });
    expect(screen.getByText('Số tiền vượt quá số dư khả dụng.')).toBeInTheDocument();
    expect(submitBtn).toBeDisabled();
  });

  it('chuyển tab Nạp tiền / Rút tiền đổi nhãn tiêu đề, ô nhập và nút xác nhận', () => {
    renderWithdrawScreen();

    expect(screen.getByText('Rút tiền từ')).toBeInTheDocument();
    expect(screen.getByLabelText('Số tiền cần rút')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Rút tiền$/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Nạp tiền' }));

    expect(screen.getByText('Nạp tiền vào')).toBeInTheDocument();
    expect(screen.getByLabelText('Số tiền cần nạp')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Nạp tiền$/ })).toBeInTheDocument();
  });

  it('rút tiền trừ số dư, reset ô nhập, hiện toast đúng nội dung và đóng được toast', async () => {
    renderWithdrawScreen();

    fireEvent.click(screen.getByRole('button', { name: '1.000.000đ' }));
    fireEvent.click(screen.getByRole('button', { name: /^Rút tiền$/ }));

    expect(
      screen.getByText('Đã rút thành công 1.000.000đ về Vietcombank •••• 4829')
    ).toBeInTheDocument();
    expect(screen.getByText('2.250.000đ')).toBeInTheDocument();
    expect((screen.getByLabelText('Số tiền cần rút') as HTMLInputElement).value).toBe('');

    fireEvent.click(screen.getByRole('button', { name: 'Đóng thông báo' }));
    await waitFor(() => {
      expect(
        screen.queryByText('Đã rút thành công 1.000.000đ về Vietcombank •••• 4829')
      ).not.toBeInTheDocument();
    });
  });

  it('nạp tiền cộng số dư vào nguồn đang chọn và hiện toast tương ứng', () => {
    renderWithdrawScreen('/doi-tac/rut-tien?source=tui-than-tai');

    fireEvent.click(screen.getByRole('tab', { name: 'Nạp tiền' }));
    fireEvent.click(screen.getByRole('button', { name: '2.000.000đ' }));
    fireEvent.click(screen.getByRole('button', { name: /^Nạp tiền$/ }));

    expect(
      screen.getByText('Đã nạp thành công 2.000.000đ vào Túi Thần Tài')
    ).toBeInTheDocument();
    expect(screen.getByText('17.200.000đ')).toBeInTheDocument();
    expect((screen.getByLabelText('Số tiền cần nạp') as HTMLInputElement).value).toBe('');
  });

  it('nút nổi Moni hiển thị bong bóng mặc định và điều hướng tới /chat mặc định (không có tham số topic)', () => {
    renderWithdrawScreen();

    expect(screen.getByText('Hỏi Moni về cửa hàng nhé!')).toBeInTheDocument();
    expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    const floatingBtn = screen.getByRole('link', { name: 'Mở chat với Moni AI' });
    fireEvent.click(floatingBtn);
    const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
    expect(chatLoc).toMatch(/^\/chat\?ctx=/);
    expect(new URL(chatLoc, 'http://localhost').searchParams.get('topic')).toBeNull();
  });
});
