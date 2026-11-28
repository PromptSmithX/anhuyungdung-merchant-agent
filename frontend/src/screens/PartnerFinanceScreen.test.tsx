import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerFinanceScreen } from './PartnerFinanceScreen';
import {
  calculateLoanPayment,
  calculatePayLater,
  calculateProfit,
} from '@/features/partner/tai-chinh';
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

function renderScreen() {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/doi-tac/tai-chinh']}>
        <Routes>
          <Route path="/doi-tac/tai-chinh" element={<PartnerFinanceScreen />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PartnerFinanceScreen — Unit tests and calculations', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe('Pure calculation functions in data.ts', () => {
    it('công thức trả góp đều 50.000.000đ kỳ hạn 12 tháng ra đúng 5.143.574đ/tháng và 171.452đ/ngày', () => {
      const res = calculateLoanPayment(50_000_000, 12);
      expect(res.monthlyPayment).toBe(5_143_574);
      expect(res.dailyPayment).toBe(171_452);
    });

    it('công thức trả góp đều 50.000.000đ kỳ hạn 24 tháng tính cùng lãi suất ra 3.080.795đ/tháng', () => {
      const res = calculateLoanPayment(50_000_000, 24);
      expect(res.monthlyPayment).toBe(3_080_795);
      expect(res.dailyPayment).toBe(102_693);
    });

    it('mô phỏng Ví Trả Sau: số tiền 5.000.000đ + phí dịch vụ 33.000đ ra đúng 5.033.000đ', () => {
      const res5 = calculatePayLater(5_000_000);
      expect(res5.serviceFee).toBe(33_000);
      expect(res5.totalPayment).toBe(5_033_000);

      const res10 = calculatePayLater(10_000_000);
      expect(res10.totalPayment).toBe(10_033_000);

      const res20 = calculatePayLater(20_000_000);
      expect(res20.totalPayment).toBe(20_033_000);
    });

    it('mô phỏng Sinh lời từ doanh thu 20.000.000đ lãi 4%/năm trong 10 ngày ra đúng 21.918đ tiền lời', () => {
      const res10 = calculateProfit(20_000_000, 10);
      expect(res10.profit).toBe(21_918);
      expect(res10.totalAmount).toBe(20_021_918);
    });
  });

  describe('Screen rendering and interactions', () => {
    it('hiển thị đầy đủ thông tin Header và lời chào chủ cửa hàng', () => {
      renderScreen();

      expect(screen.getByRole('heading', { name: 'Hỗ trợ tài chính', level: 1 })).toBeInTheDocument();
      expect(screen.getByText(MOCK_MERCHANT.name)).toBeInTheDocument();
      expect(screen.getByText('đang có những đặc quyền sau:')).toBeInTheDocument();
    });

    it('hiển thị đủ 3 thẻ sản phẩm trong carousel', () => {
      renderScreen();

      expect(screen.getByText('Vay Nhanh')).toBeInTheDocument();
      expect(screen.getByText('Ví Trả Sau')).toBeInTheDocument();
      expect(screen.getByText('Sinh lời từ doanh thu')).toBeInTheDocument();

      // Quyền lợi của 3 sản phẩm
      expect(screen.getByText('Không chứng minh thu nhập')).toBeInTheDocument();
      expect(screen.getByText('Không hồ sơ, không thủ tục')).toBeInTheDocument();
      expect(screen.getByText('Nhận tiền lời mỗi ngày')).toBeInTheDocument();
    });

    it('hiển thị 3 khối tiêu đề mô phỏng và các con số ban đầu chuẩn xác', () => {
      renderScreen();

      expect(screen.getByText('Mô phỏng tiền vay')).toBeInTheDocument();
      expect(screen.getByText('Mô phỏng tiền phải trả')).toBeInTheDocument();
      expect(screen.getByText('Mô phỏng tiền sinh lời')).toBeInTheDocument();

      // Số liệu vay ban đầu (12 tháng)
      expect(screen.getByText('5.143.574đ')).toBeInTheDocument();
      expect(screen.getByText('171.452đ')).toBeInTheDocument();

      // Số liệu trả sau ban đầu (5 triệu)
      expect(screen.getByText('5.033.000đ')).toBeInTheDocument();

      // Số liệu sinh lời ban đầu (10 ngày)
      expect(screen.getByText('20.021.918đ')).toBeInTheDocument();
      expect(screen.getByText('+21.918đ tiền lời')).toBeInTheDocument();
    });

    it('chuyển chip kỳ hạn 24 tháng thì cập nhật số tiền phải trả', () => {
      renderScreen();

      // Ban đầu 5.143.574đ
      expect(screen.getByText('5.143.574đ')).toBeInTheDocument();

      // Bấm chip 24 tháng
      const chip24 = screen.getByRole('button', { name: '24 tháng' });
      fireEvent.click(chip24);

      // Cập nhật thành 3.080.795đ
      expect(screen.getByText('3.080.795đ')).toBeInTheDocument();
      expect(screen.getByText('102.693đ')).toBeInTheDocument();
    });

    it('chuyển chip số tiền trả sau sang 10 triệu cập nhật tổng tiền phải trả', () => {
      renderScreen();

      expect(screen.getByText('5.033.000đ')).toBeInTheDocument();

      const chip10tr = screen.getByRole('button', { name: '10 triệu' });
      fireEvent.click(chip10tr);

      expect(screen.getByText('10.033.000đ')).toBeInTheDocument();
    });

    it('bấm nút 👍 khảo sát hiển thị toast "Cảm ơn bạn đã góp ý"', async () => {
      renderScreen();

      const thumbsUpBtn = screen.getByRole('button', { name: 'Hài lòng' });
      fireEvent.click(thumbsUpBtn);

      await waitFor(() => {
        expect(screen.getByText('Cảm ơn bạn đã góp ý')).toBeInTheDocument();
      });
    });

    it('bấm nút 👎 khảo sát cũng hiển thị toast "Cảm ơn bạn đã góp ý"', async () => {
      renderScreen();

      const thumbsDownBtn = screen.getByRole('button', { name: 'Chưa hài lòng' });
      fireEvent.click(thumbsDownBtn);

      await waitFor(() => {
        expect(screen.getByText('Cảm ơn bạn đã góp ý')).toBeInTheDocument();
      });
    });

    it('hiển thị khối Điều kiện sở hữu đặc quyền, Disclaimer và SimulatedDataBadge', () => {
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

      expect(screen.getByText('Dữ liệu mô phỏng')).toBeInTheDocument();
    });
  });
});
