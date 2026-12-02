import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { usePromoStore } from '@/features/promo';
import { dataSource } from '@/data';
import { RecommendationDetailScreen } from './RecommendationDetailScreen';
import { CampaignDetailScreen } from './CampaignDetailScreen';
import { InsightsScreen } from './InsightsScreen';
import { CustomersScreen } from './CustomersScreen';
import { HomeScreen } from './HomeScreen';
import { MiniappTabBar } from './MiniappTabBar';

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });
}

function renderWithProviders(ui: React.ReactElement, initialRoute = '/') {
  const queryClient = createTestQueryClient();
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialRoute]}>{ui}</MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Miniapp Screens & Demo Flow', () => {
  beforeEach(() => {
    usePromoStore.getState().reset();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  describe('MiniappTabBar', () => {
    it('hiển thị 3 tab chuẩn miniapp Trợ lý AI: Trợ lý, Tổng quan, Khách hàng', () => {
      renderWithProviders(<MiniappTabBar activePath="/insights" />);

      expect(screen.getByText('Trợ lý')).toBeInTheDocument();
      expect(screen.getByText('Tổng quan')).toBeInTheDocument();
      expect(screen.getByText('Khách hàng')).toBeInTheDocument();
    });
  });

  describe('RecommendationDetailScreen (/recommendations/:id)', () => {
    it('render màn đề xuất chi tiết với Header sub, RecommendationCard, PromoSimCard và nút Duyệt/Sửa/Bỏ', async () => {
      renderWithProviders(
        <Routes>
          <Route path="/recommendations/:id" element={<RecommendationDetailScreen />} />
        </Routes>,
        '/recommendations/rec-vip-winback'
      );

      // Header sub & dòng phụ thân thiện không lộ ID kỹ thuật
      expect(screen.getByText('Đề xuất từ Trợ lý AI')).toBeInTheDocument();
      expect(screen.getByText('Đề xuất ngày 24/11 · Chờ bạn duyệt')).toBeInTheDocument();

      // Đợi dữ liệu tải xong
      await waitFor(
        () => {
          expect(screen.getAllByText(/Ưu đãi giữ chân 12 khách VIP/).length).toBeGreaterThanOrEqual(1);
        },
        { timeout: 8000 }
      );

      // Kiểm tra chỉ có duy nhất 1 bộ nút hành động ở StickyBottomAction (đã ẩn bộ nút trong card)
      expect(screen.getAllByRole('button', { name: 'Duyệt' }).length).toBe(1);
      expect(screen.getAllByRole('button', { name: 'Sửa %' }).length).toBe(1);
      expect(screen.getAllByRole('button', { name: 'Bỏ' }).length).toBe(1);

      // Kiểm tra có card tính thử và phần vì sao
      expect(screen.getByText(/Tính thử giảm 15%/)).toBeInTheDocument();
      expect(screen.getByText('Vì sao?')).toBeInTheDocument();
      expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    });

    it('luồng duyệt đề xuất: mở sheet xác nhận -> bấm xác nhận -> store chuyển sang approved -> hiện banner thành công và CTA', async () => {
      renderWithProviders(
        <Routes>
          <Route path="/recommendations/:id" element={<RecommendationDetailScreen />} />
        </Routes>,
        '/recommendations/rec-vip-winback'
      );

      // Đợi dữ liệu
      await waitFor(() => {
        expect(screen.getAllByRole('button', { name: 'Duyệt' }).length).toBeGreaterThanOrEqual(1);
      });

      // Trạng thái ban đầu trong store
      expect(usePromoStore.getState().items['rec-vip-winback']?.status ?? 'draft').toBe('draft');

      // Click nút Duyệt
      const approveButtons = screen.getAllByRole('button', { name: 'Duyệt' });
      fireEvent.click(approveButtons[0]);

      // Sheet xác nhận xuất hiện
      await waitFor(() => {
        expect(screen.getByText('Xác nhận duyệt chiến dịch')).toBeInTheDocument();
      });

      // Bấm nút "Xác nhận duyệt" trong ApproveConfirm
      const confirmBtn = screen.getByRole('button', { name: 'Xác nhận duyệt' });
      expect(confirmBtn).toBeInTheDocument();
      fireEvent.click(confirmBtn);

      // Store cập nhật sang approved
      await waitFor(() => {
        expect(usePromoStore.getState().items['rec-vip-winback']?.status).toBe('approved');
      });

      // Banner thành công và các nút CTA xuất hiện, dòng phụ cập nhật
      await waitFor(() => {
        expect(screen.getByText('Chiến dịch đã được duyệt thành công')).toBeInTheDocument();
        expect(screen.getByText('Đề xuất ngày 24/11 · Đã duyệt')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Xem kết quả chiến dịch trước' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Hỏi trợ lý về chiến dịch' })).toBeInTheDocument();
      });
    });

    it('mở sheet Sửa % khi truyền ?sheet=edit và cho phép đổi mức giảm', async () => {
      renderWithProviders(
        <Routes>
          <Route path="/recommendations/:id" element={<RecommendationDetailScreen />} />
        </Routes>,
        '/recommendations/rec-vip-winback?sheet=edit'
      );

      await waitFor(() => {
        expect(screen.getByText('Chọn mức giảm cho đợt ưu đãi')).toBeInTheDocument();
      });

      // Bấm chọn mức 20 %
      const chip20 = screen.getByRole('button', { name: '20 %' });
      fireEvent.click(chip20);

      // Nút lưu cập nhật text và đợi load mô phỏng xong
      const saveBtn = screen.getByRole('button', { name: 'Lưu mức giảm 20%' });
      await waitFor(() => {
        expect(saveBtn).not.toBeDisabled();
      });
      fireEvent.click(saveBtn);

      // Store ghi nhận mức giảm mới
      await waitFor(() => {
        expect(usePromoStore.getState().items['rec-vip-winback']?.discountPct).toBe(20);
      });
    });
  });

  describe('CampaignDetailScreen (/campaigns/:id)', () => {
    it('render kết quả chiến dịch cũ với số liệu đối chứng, uplift và CTA', async () => {
      renderWithProviders(
        <Routes>
          <Route path="/campaigns/:id" element={<CampaignDetailScreen />} />
        </Routes>,
        '/campaigns/cmp-2026-10'
      );

      expect(screen.getByText('Kết quả chiến dịch')).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByText('Chiến dịch Tri ân Thu Đông 2026')).toBeInTheDocument();
      });

      // Nhóm nhận vs đối chứng
      expect(screen.getByText('Nhóm nhận ưu đãi')).toBeInTheDocument();
      expect(screen.getByText('Nhóm đối chứng')).toBeInTheDocument();

      // 2 nút CTA ở StickyBottomAction
      expect(screen.getByRole('button', { name: 'Tạo chiến dịch tương tự' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Hỏi trợ lý về kết quả' })).toBeInTheDocument();

      // Bấm CTA hiện toast thông báo
      fireEvent.click(screen.getByRole('button', { name: 'Tạo chiến dịch tương tự' }));
      expect(screen.getByText(/Tính năng tạo chiến dịch đang được xử lý/)).toBeInTheDocument();
      expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    });
  });

  describe('InsightsScreen (/insights)', () => {
    it('render đầy đủ Header sub, StoreSwitcher, KPI, Dự báo, Bất thường và TabBar', async () => {
      renderWithProviders(
        <Routes>
          <Route path="/insights" element={<InsightsScreen />} />
        </Routes>,
        '/insights'
      );

      expect(screen.getByText('Tổng quan kinh doanh')).toBeInTheDocument();

      // Chờ các section cards tải dữ liệu
      await waitFor(
        () => {
          expect(screen.getByText('Doanh thu')).toBeInTheDocument();
          expect(screen.getByText('Giờ cao điểm')).toBeInTheDocument();
          expect(screen.getByText('Dự báo doanh thu')).toBeInTheDocument();
          expect(screen.getByText('Cảnh báo bất thường')).toBeInTheDocument();
        },
        { timeout: 8000 }
      );

      // TabBar hiển thị
      expect(screen.getByText('Tổng quan')).toBeInTheDocument();
      expect(screen.getByText('Khách hàng')).toBeInTheDocument();
      expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    });
  });

  describe('CustomersScreen (/customers)', () => {
    it('chuyển đổi giữa 3 tab lọc MoMo (Tất cả / Sắp rời bỏ / Giá trị cao) và hiển thị CTA tới đề xuất', async () => {
      renderWithProviders(
        <Routes>
          <Route path="/customers" element={<CustomersScreen />} />
        </Routes>,
        '/customers'
      );

      expect(screen.getAllByText('Khách hàng').length).toBeGreaterThanOrEqual(1);

      // Chờ tab mặc định Tất cả tải xong
      await waitFor(
        () => {
          expect(screen.getByText('Nhóm khách hàng')).toBeInTheDocument();
        },
        { timeout: 8000 }
      );

      // Chuyển sang tab Sắp rời bỏ
      const riskTab = screen.getByRole('button', { name: 'Sắp rời bỏ' });
      fireEvent.click(riskTab);

      // Hiển thị RiskList và CTA đề xuất giữ chân
      await waitFor(
        () => {
          expect(screen.getByText('Khách sắp rời bỏ')).toBeInTheDocument();
          expect(screen.getByText('Đề xuất giữ chân khách')).toBeInTheDocument();
          expect(screen.getByText('Xem đề xuất')).toBeInTheDocument();
        },
        { timeout: 8000 }
      );

      // Chuyển sang tab Giá trị cao (CLV)
      const clvTab = screen.getByRole('button', { name: /Giá trị cao/ });
      fireEvent.click(clvTab);

      await waitFor(
        () => {
          expect(screen.getByText('Giá trị khách hàng')).toBeInTheDocument();
        },
        { timeout: 8000 }
      );
      expect(screen.queryByText(/Dữ liệu mô phỏng/)).not.toBeInTheDocument();
    });
  });

  describe('HomeScreen: khối Trợ lý AI · Moni', () => {
    it('lấy dữ liệu từ overview (doanh thu hôm nay), không gọi API tool morning_brief cũ', async () => {
      const getTool = vi.spyOn(dataSource, 'getTool');
      renderWithProviders(<HomeScreen />);

      const card = await screen.findByTestId('home-moni-brief', {}, { timeout: 8000 });
      await waitFor(() => expect(card).toHaveTextContent('8.793.000đ'), { timeout: 8000 });
      expect(getTool).not.toHaveBeenCalledWith(expect.anything(), 'morning_brief', expect.anything());
      expect(getTool).not.toHaveBeenCalledWith(expect.anything(), 'morning_brief');
      getTool.mockRestore();
    });
  });
});
