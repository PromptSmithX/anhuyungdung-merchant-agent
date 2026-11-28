import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { PartnerLedgerScreen } from './PartnerLedgerScreen';
import {
  getWeekRange,
  getWeekDays,
  getMonthGrid,
  formatRevenueDayLabel,
  formatRevenueWeekLabel,
  formatRevenueMonthLabel,
  getPreviousMonthBannerText,
} from '@/features/partner/so-thu-chi/calendar';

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
      <MemoryRouter initialEntries={['/doi-tac/so-thu-chi']}>
        <Routes>
          <Route path="/doi-tac/so-thu-chi" element={<PartnerLedgerScreen />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('Logic ngày và lịch (calendar.ts) với ngày cố định 2026-11-27', () => {
  const refDate = '2026-11-27';

  it('getWeekRange tính đúng Thứ 2 (23/11) đến Chủ nhật (29/11)', () => {
    const { start, end } = getWeekRange(refDate);
    expect(start.getFullYear()).toBe(2026);
    expect(start.getMonth() + 1).toBe(11);
    expect(start.getDate()).toBe(23); // Thứ 2

    expect(end.getFullYear()).toBe(2026);
    expect(end.getMonth() + 1).toBe(11);
    expect(end.getDate()).toBe(29); // Chủ nhật
  });

  it('getWeekDays trả về 7 ngày trong tuần với ngày 27 là today, 28-29 là tương lai & weekend', () => {
    const days = getWeekDays(refDate, refDate);
    expect(days).toHaveLength(7);

    // Thứ 2 (ngày 23)
    expect(days[0].dayNumber).toBe(23);
    expect(days[0].isWeekend).toBe(false);
    expect(days[0].isToday).toBe(false);

    // Thứ 6 (ngày 27)
    expect(days[4].dayNumber).toBe(27);
    expect(days[4].isToday).toBe(true);
    expect(days[4].isFuture).toBe(false);

    // Thứ 7 (ngày 28)
    expect(days[5].dayNumber).toBe(28);
    expect(days[5].isWeekend).toBe(true);
    expect(days[5].isFuture).toBe(true);

    // Chủ nhật (ngày 29)
    expect(days[6].dayNumber).toBe(29);
    expect(days[6].isWeekend).toBe(true);
    expect(days[6].isFuture).toBe(true);
  });

  it('getMonthGrid bắt đầu từ Thứ 2 (26/10) và ngày 1/11 có nhãn "1/11"', () => {
    const grid = getMonthGrid(refDate, refDate);
    // Bội số của 7
    expect(grid.length % 7).toBe(0);

    // Ô đầu tiên là 26/10 (Thứ 2 của tuần chứa 1/11)
    expect(grid[0].dayNumber).toBe(26);
    expect(grid[0].month).toBe(10);
    expect(grid[0].isCurrentMonth).toBe(false);

    // Ngày 1/11 là Chủ nhật (vị trí index 6) và có nhãn "1/11"
    const nov1 = grid.find((d) => d.dateString === '2026-11-01');
    expect(nov1).toBeDefined();
    expect(nov1?.label).toBe('1/11');
    expect(nov1?.isCurrentMonth).toBe(true);
  });

  it('các hàm định dạng nhãn doanh thu và banner tháng trước', () => {
    expect(formatRevenueDayLabel('2026-11-27')).toBe('Doanh thu ngày 27/11');
    expect(formatRevenueWeekLabel(refDate)).toBe('Doanh thu tuần 23/11 - 29/11');
    expect(formatRevenueMonthLabel(refDate)).toBe('Doanh thu tháng 11/2026');
    expect(getPreviousMonthBannerText(refDate)).toBe('Nhìn lại doanh thu tháng 10/2026');
  });
});

describe('Màn hình Sổ thu chi (PartnerLedgerScreen)', () => {
  beforeEach(() => {
    vi.useRealTimers();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('mặc định chọn "Tuần này", hiển thị đúng nhãn doanh thu tuần và banner báo cáo tuần trước', () => {
    renderScreen();

    // Tiêu đề header
    expect(screen.getByRole('heading', { name: 'Sổ thu chi' })).toBeInTheDocument();

    // Nhãn doanh thu tuần
    expect(screen.getByText('Doanh thu tuần 23/11 - 29/11')).toBeInTheDocument();

    // Số doanh thu mặc định là 0
    expect(screen.getByText('0')).toBeInTheDocument();

    // Banner tuần trước
    expect(screen.getByText('Báo cáo tuần trước đã có')).toBeInTheDocument();
  });

  it('chọn "Hôm nay" -> đổi nhãn doanh thu ngày, ẩn banner và ẩn lịch', () => {
    renderScreen();

    // Bấm chip "Hôm nay"
    fireEvent.click(screen.getByRole('tab', { name: 'Hôm nay' }));

    // Nhãn doanh thu đổi sang ngày
    expect(screen.getByText('Doanh thu ngày 27/11')).toBeInTheDocument();

    // Banner và Lịch bị ẩn
    expect(screen.queryByText('Báo cáo tuần trước đã có')).not.toBeInTheDocument();
    expect(screen.queryByText('T2')).not.toBeInTheDocument();
    expect(screen.queryByText('CN')).not.toBeInTheDocument();
  });

  it('chọn "Tháng này" -> đổi nhãn doanh thu tháng, hiển thị lưới tháng đủ ngày và nút "Đóng lịch"', () => {
    renderScreen();

    // Bấm chip "Tháng này"
    fireEvent.click(screen.getByRole('tab', { name: 'Tháng này' }));

    // Nhãn doanh thu đổi sang tháng
    expect(screen.getByText('Doanh thu tháng 11/2026')).toBeInTheDocument();

    // Banner tháng
    expect(screen.getByText('Nhìn lại doanh thu tháng 10/2026')).toBeInTheDocument();

    // Nút "Đóng lịch" xuất hiện
    expect(screen.getByText('Đóng lịch')).toBeInTheDocument();

    // Ô ngày đầu tháng "1/11" có trong lưới
    expect(screen.getByText('1/11')).toBeInTheDocument();
  });

  it('bấm "Đóng lịch" -> thu gọn lịch về 1 hàng tuần và đổi nút thành "Mở lịch"', () => {
    renderScreen();

    // Chuyển sang Tháng này
    fireEvent.click(screen.getByRole('tab', { name: 'Tháng này' }));

    const closeBtn = screen.getByText('Đóng lịch');
    fireEvent.click(closeBtn);

    // Đổi thành "Mở lịch"
    expect(screen.getByText('Mở lịch')).toBeInTheDocument();

    // Bấm lại mở lịch
    fireEvent.click(screen.getByText('Mở lịch'));
    expect(screen.getByText('Đóng lịch')).toBeInTheDocument();
  });

  it('bấm ô ngày trong lịch -> chọn ngày và đổi nhãn doanh thu thành "Doanh thu ngày dd/MM"', () => {
    renderScreen();

    // Mặc định ở "Tuần này", có các ô ngày 23 đến 29
    const day25Button = screen.getByRole('button', { name: /Ngày 25\/11/ });
    fireEvent.click(day25Button);

    // Nhãn doanh thu đổi thành ngày 25/11
    expect(screen.getByText('Doanh thu ngày 25/11')).toBeInTheDocument();
  });

  it('bấm icon mắt -> ẩn số tiền thành *** và bấm lại hiện lại số tiền', () => {
    renderScreen();

    expect(screen.getByText('0')).toBeInTheDocument();

    // Bấm nút ẩn doanh thu
    const eyeBtn = screen.getByLabelText('Ẩn doanh thu');
    fireEvent.click(eyeBtn);

    // Hiển thị ***
    expect(screen.getByText('***')).toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();

    // Bấm lại để hiện
    const showBtn = screen.getByLabelText('Hiện doanh thu');
    fireEvent.click(showBtn);
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('bấm tab thang "Mở rộng ⌄" -> hiển thị mock tổng thu/chi/số GD và đổi thành "Thu gọn"', () => {
    renderScreen();

    const expandBtn = screen.getByText('Mở rộng');
    fireEvent.click(expandBtn);

    // Hiện các mục mock
    expect(screen.getByText('Tổng thu')).toBeInTheDocument();
    expect(screen.getByText('Tổng chi')).toBeInTheDocument();
    expect(screen.getByText('Số GD')).toBeInTheDocument();
    expect(screen.getByText('Thu gọn')).toBeInTheDocument();

    // Bấm thu gọn
    fireEvent.click(screen.getByText('Thu gọn'));
    expect(screen.queryByText('Tổng thu')).not.toBeInTheDocument();
    expect(screen.getByText('Mở rộng')).toBeInTheDocument();
  });

  it('bấm nút FAB "+ Ghi chép GD" -> hiển thị toast "Ghi chép giao dịch: Sắp ra mắt"', async () => {
    renderScreen();

    const fabBtn = screen.getByRole('button', { name: 'Ghi chép giao dịch' });
    fireEvent.click(fabBtn);

    await waitFor(() => {
      expect(screen.getByText('Ghi chép giao dịch: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('bấm chip "Tùy chỉnh" -> kích hoạt toast "Tùy chỉnh: Sắp ra mắt"', async () => {
    renderScreen();

    const customTab = screen.getByRole('tab', { name: 'Tùy chỉnh' });
    fireEvent.click(customTab);

    await waitFor(() => {
      expect(screen.getByText('Tùy chỉnh: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('bấm "Xem ngay" trên banner báo cáo -> hiển thị toast "Báo cáo: Sắp ra mắt"', async () => {
    renderScreen();

    const viewNowBtn = screen.getByRole('button', { name: 'Xem ngay' });
    fireEvent.click(viewNowBtn);

    await waitFor(() => {
      expect(screen.getByText('Báo cáo: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('bấm link "Xem đối soát" -> hiển thị toast "Xem đối soát: Sắp ra mắt"', async () => {
    renderScreen();

    const reconcileLink = screen.getByText('Xem đối soát');
    fireEvent.click(reconcileLink);

    await waitFor(() => {
      expect(screen.getByText('Xem đối soát: Sắp ra mắt')).toBeInTheDocument();
    });
  });

  it('cuối trang có huy hiệu "Dữ liệu mô phỏng" và trạng thái rỗng "Không có giao dịch nào"', () => {
    renderScreen();

    expect(screen.getByText('Không có giao dịch nào')).toBeInTheDocument();
    expect(screen.getByText('Bạn chọn khung thời gian khác nhé')).toBeInTheDocument();
    expect(screen.getByText('Dữ liệu mô phỏng')).toBeInTheDocument();
  });
});
