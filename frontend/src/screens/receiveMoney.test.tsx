import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ReceiveMoneyHomeScreen } from './ReceiveMoneyHomeScreen';
import { ReceiveMoneyHistoryScreen } from './ReceiveMoneyHistoryScreen';
import { ReceiveMoneyVipScreen } from './ReceiveMoneyVipScreen';

function renderApp(initial: string) {
  return render(
    <MemoryRouter initialEntries={[initial]}>
      <Routes>
        <Route path="/nhan-tien/home" element={<ReceiveMoneyHomeScreen />} />
        <Route path="/nhan-tien/lich-su" element={<ReceiveMoneyHistoryScreen />} />
        <Route path="/nhan-tien/vip" element={<ReceiveMoneyVipScreen />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('Miniapp Nhận tiền', () => {
  afterEach(() => cleanup());

  it('/nhan-tien/home hiển thị thẻ ngân hàng nhận + QR giả + dữ liệu giả', () => {
    renderApp('/nhan-tien/home');
    expect(screen.getByText('Nhận tiền qua mã QR')).toBeInTheDocument();
    expect(screen.getByText('0901234567')).toBeInTheDocument();
    expect(screen.getAllByText('NGUYỄN MINH AN').length).toBeGreaterThan(0);
    expect(screen.getByText('Đủ xu đổi liền')).toBeInTheDocument();
  });

  it('"+ Thêm số tiền" mở sheet nhập tiền', () => {
    renderApp('/nhan-tien/home');
    fireEvent.click(screen.getByText('Thêm số tiền'));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('/nhan-tien/lich-su hiển thị trạng thái rỗng và chip lọc', () => {
    renderApp('/nhan-tien/lich-su');
    expect(screen.getByText('Bạn không có giao dịch nhận tiền nào gần đây')).toBeInTheDocument();
    expect(screen.getByText('Nhận qua QR')).toBeInTheDocument();
  });

  it('/nhan-tien/vip hiển thị hạng, mốc và bật switch', () => {
    renderApp('/nhan-tien/vip');
    expect(screen.getByText('Nhận tiền vào Túi Thần Tài')).toBeInTheDocument();
    expect(screen.getByText('TIÊU CHUẨN')).toBeInTheDocument();
    const sw = screen.getByRole('switch');
    fireEvent.click(sw);
    expect(sw).toHaveAttribute('aria-checked', 'true');
  });

  it('đổi tab bằng TabBar sub-app', () => {
    renderApp('/nhan-tien/home');
    fireEvent.click(screen.getByText('VIP Club'));
    expect(screen.getByText('Nhận tiền vào Túi Thần Tài')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Lịch sử nhận tiền'));
    expect(screen.getByText('Nhận tiền gần đây')).toBeInTheDocument();
  });
});
