import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerFinanceScreen } from './PartnerFinanceScreen';
import { getLoanSimulation } from '@/features/partner/tai-chinh';
import { MOCK_MERCHANT } from '@/features/partner';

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
      <MemoryRouter initialEntries={['/doi-tac/tai-chinh']}>
        <Routes>
          <Route path="/doi-tac/tai-chinh" element={<PartnerFinanceScreen />} />
          <Route path="/chat" element={<ChatLocationSpy />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerFinanceScreen — Unit tests and prototype alignment', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe('Loan simulation values in data.ts', () => {
    it('trả về đúng cả 4 tổ hợp theo prototype JS', () => {
      expect(getLoanSimulation('tra-gop', 12)).toMatchObject({
        principal: 50_000_000,
        monthlyPayment: 5_143_574,
        dailyPayment: 171_452,
      });
      expect(getLoanSimulation('tra-gop', 24)).toMatchObject({
        principal: 50_000_000,
        monthlyPayment: 2_890_000,
        dailyPayment: 96_333,
      });
      expect(getLoanSimulation('ung-nhanh', 12)).toMatchObject({
        principal: 5_000_000,
        monthlyPayment: 485_000,
        dailyPayment: 16_166,
      });
      expect(getLoanSimulation('ung-nhanh', 24)).toMatchObject({
        principal: 5_000_000,
        monthlyPayment: 265_000,
        dailyPayment: 8_833,
      });
    });
  });

  describe('Screen rendering and interactions', () => {
    it('hiển thị header Hỗ trợ tài chính, lời chào chủ cửa hàng và nút Hỗ trợ tới chat golden_hour', () => {
      renderScreen();

      expect(
        screen.getByRole('heading', { name: 'Hỗ trợ tài chính', level: 1 })
      ).toBeInTheDocument();
      expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
      expect(screen.getByText('đang có những đặc quyền sau:')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Hỗ trợ khách hàng' }));
      const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
      expect(chatLoc).toMatch(/^\/chat\?/);
      expect(chatLoc).toContain('topic=golden_hour');
    });

    it('hiển thị 2 thẻ đặc quyền Vay Nhanh và Ví Trả Sau', () => {
      renderScreen();

      expect(screen.getByText('Vay Nhanh')).toBeInTheDocument();
      expect(screen.getByText('Ví Trả Sau')).toBeInTheDocument();
      expect(screen.queryByText('Sinh lời từ doanh thu')).not.toBeInTheDocument();

      expect(screen.getByText('Không chứng minh thu nhập')).toBeInTheDocument();
      expect(screen.getByText('Không lãi suất đến 45 ngày')).toBeInTheDocument();
    });

    it('hiển thị đúng số liệu Tính thử tiền vay cho cả 4 tổ hợp (Vay trả góp / Ứng nhanh × 12 / 24 tháng)', () => {
      renderScreen();

      expect(screen.getByText('Tính thử tiền vay')).toBeInTheDocument();

      // 1. Vay trả góp + 12 tháng
      expect(screen.getByText('50.000.000đ')).toBeInTheDocument();
      expect(screen.getByText('5.143.574đ/tháng')).toBeInTheDocument();
      expect(screen.getByText('(Khoảng 171.452đ/ngày)')).toBeInTheDocument();

      // 2. Vay trả góp + 24 tháng
      fireEvent.click(screen.getByRole('button', { name: '24 tháng' }));
      expect(screen.getByText('2.890.000đ/tháng')).toBeInTheDocument();
      expect(screen.getByText('(Khoảng 96.333đ/ngày)')).toBeInTheDocument();

      // 3. Ứng nhanh + 24 tháng
      fireEvent.click(screen.getByRole('tab', { name: 'Ứng nhanh' }));
      expect(screen.getByText('5.000.000đ')).toBeInTheDocument();
      expect(screen.getByText('265.000đ/tháng')).toBeInTheDocument();
      expect(screen.getByText('(Khoảng 8.833đ/ngày)')).toBeInTheDocument();

      // 4. Ứng nhanh + 12 tháng
      fireEvent.click(screen.getByRole('button', { name: '12 tháng' }));
      expect(screen.getByText('485.000đ/tháng')).toBeInTheDocument();
      expect(screen.getByText('(Khoảng 16.166đ/ngày)')).toBeInTheDocument();
    });

    it('nút khảo sát chọn đơn (single-select) và nút đang chọn chuyển màu hồng', async () => {
      renderScreen();

      const thumbsUpBtn = screen.getByRole('button', { name: 'Hài lòng' });
      const thumbsDownBtn = screen.getByRole('button', { name: 'Chưa hài lòng' });

      fireEvent.click(thumbsUpBtn);
      expect(thumbsUpBtn).toHaveAttribute('aria-pressed', 'true');
      expect(thumbsUpBtn).toHaveClass('border-brand', 'bg-brand-soft', 'text-brand');
      expect(thumbsDownBtn).toHaveAttribute('aria-pressed', 'false');

      await waitFor(() => {
        expect(screen.getByText('Cảm ơn bạn đã góp ý')).toBeInTheDocument();
      });

      fireEvent.click(thumbsDownBtn);
      expect(thumbsDownBtn).toHaveAttribute('aria-pressed', 'true');
      expect(thumbsDownBtn).toHaveClass('border-brand', 'bg-brand-soft', 'text-brand');
      expect(thumbsUpBtn).toHaveAttribute('aria-pressed', 'false');
      expect(thumbsUpBtn).not.toHaveClass('text-brand');
    });

    it('hiển thị khối Điều kiện sở hữu đặc quyền, Disclaimer và không hiển thị nhãn Dữ liệu mô phỏng', () => {
      renderScreen();

      expect(screen.getByText('Điều kiện sở hữu đặc quyền')).toBeInTheDocument();
      expect(
        screen.getByText('Cửa hàng đã được xác thực thông tin trên MoMo.')
      ).toBeInTheDocument();
      expect(
        screen.getByText('Có doanh thu đều đặn qua Loa thông báo chuyển khoản MoMo hàng tháng.')
      ).toBeInTheDocument();

      expect(
        screen.getByText(/Ví Trả Sau, Vay Nhanh và Túi Thần Tài là sản phẩm do các Đối tác Tài chính cung cấp/)
      ).toBeInTheDocument();

      expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    });

    it('nút nổi Moni hiển thị bong bóng và điều hướng tới /chat với topic=finance_perks', () => {
      renderScreen();

      expect(screen.getByText('Khám phá đặc quyền tài chính dành riêng cho cửa hàng')).toBeInTheDocument();
      const floatingBtn = screen.getByRole('link', { name: 'Mở chat với Moni AI' });
      fireEvent.click(floatingBtn);
      const chatLoc = screen.getByTestId('chat-route').textContent ?? '';
      expect(chatLoc).toMatch(/^\/chat\?ctx=.*topic=finance_perks/);
    });
  });
});
