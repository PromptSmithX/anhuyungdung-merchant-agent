import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import {
  TopActions,
  WalletStrip,
  QuickActionsGrid,
  RecommendedServices,
  PromoBanner,
  MovieCarousel,
  OnboardingChecklist,
  SecurityNotice,
  FeedbackBanner,
} from './index';

describe('momo-shell features', () => {
  it('TopActions render đủ 4 nút tiện ích (gồm Ví tiện ích, không có Đối tác MoMo) và bắt sự kiện click', () => {
    const onClick = vi.fn();
    render(<TopActions onActionClick={onClick} />);
    expect(screen.getByText('Nạp/Rút')).toBeInTheDocument();
    expect(screen.getByText('Nhận tiền')).toBeInTheDocument();
    expect(screen.getByText('QR Thanh toán')).toBeInTheDocument();
    expect(screen.getByText('Ví tiện ích')).toBeInTheDocument();
    expect(screen.queryByText('Đối tác MoMo')).not.toBeInTheDocument();

    fireEvent.click(screen.getByText('Nạp/Rút'));
    expect(onClick).toHaveBeenCalledWith('topup', 'Nạp/Rút');
  });

  it('WalletStrip hiển thị 4 cột (mắt ẩn + 3 ví) và toggle số dư', () => {
    const onAction = vi.fn();
    render(<WalletStrip onActionClick={onAction} />);
    expect(screen.getByText('Ví MoMo')).toBeInTheDocument();
    expect(screen.getByText('Ví Trả Sau')).toBeInTheDocument();
    expect(screen.getByText('Túi Thần Tài')).toBeInTheDocument();
    expect(screen.getByText('********')).toBeInTheDocument();

    const eyeBtn = screen.getByLabelText('Hiện số dư');
    fireEvent.click(eyeBtn);
    expect(screen.getByText('0đ')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Trung Tâm Tài Chính của bạn'));
    expect(onAction).toHaveBeenCalledWith('finance_center');
  });

  it('QuickActionsGrid render 12 tiện ích đúng nhãn với Đối tác MoMo nổi bật (badge Moni AI) thay Data 4G/5G', () => {
    const onAction = vi.fn();
    render(<QuickActionsGrid onActionClick={onAction} />);
    expect(screen.getByText('Chuyển tiền')).toBeInTheDocument();
    expect(screen.getByText('Đối tác MoMo')).toBeInTheDocument();
    expect(screen.getByText('Moni AI')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Đối tác MoMo – có trợ lý Moni AI' })).toBeInTheDocument();
    expect(screen.queryByText('Data 4G/5G')).not.toBeInTheDocument();
    expect(screen.getByText('Cộng đồng')).toBeInTheDocument();
    expect(screen.getByText(/Mua vé/)).toBeInTheDocument();
    expect(screen.getByText(/Xem thêm/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Chuyển tiền'));
    expect(onAction).toHaveBeenCalledWith('transfer', 'Chuyển tiền');

    fireEvent.click(screen.getByText('Đối tác MoMo'));
    expect(onAction).toHaveBeenCalledWith('partner', 'Đối tác MoMo');
  });

  it('RecommendedServices render các đề xuất tài chính phẳng', () => {
    const onAction = vi.fn();
    render(<RecommendedServices onItemClick={onAction} />);
    expect(screen.getByText('MoMo đề xuất')).toBeInTheDocument();
    expect(screen.getByText('Vay Nhanh')).toBeInTheDocument();
    expect(screen.getByText('Quỹ')).toBeInTheDocument();
    expect(screen.getByText(/Điểm tín d…/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Vay Nhanh'));
    expect(onAction).toHaveBeenCalledWith('quick_loan', 'Vay Nhanh');
  });

  it('PromoBanner render banner sự kiện với nút Vào xem', () => {
    const onPromo = vi.fn();
    render(<PromoBanner onPromoClick={onPromo} />);
    expect(screen.getByText('Có thể bạn quan tâm')).toBeInTheDocument();
    expect(screen.getByText(/Mở Ví Trả Sau/)).toBeInTheDocument();
    expect(screen.getAllByText('Vào xem').length).toBeGreaterThan(0);
  });

  it('MovieCarousel render danh sách phim rạp và rating sao', () => {
    const onMovie = vi.fn();
    render(<MovieCarousel onMovieClick={onMovie} />);
    expect(screen.getByText(/Đáng xem tuần này/)).toBeInTheDocument();
    expect(screen.getByText(/Thám Tử Lừng Danh/)).toBeInTheDocument();
    expect(screen.getByText(/Hành Trình Rực Rỡ/)).toBeInTheDocument();
    expect(screen.getAllByText('16+').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByText(/Thám Tử Lừng Danh/));
    expect(onMovie).toHaveBeenCalled();
  });

  it('OnboardingChecklist render 4 bước bắt đầu với MoMo', () => {
    const onItem = vi.fn();
    render(<OnboardingChecklist onItemClick={onItem} />);
    expect(screen.getByText('Bắt đầu với MoMo')).toBeInTheDocument();
    expect(screen.getByText('Mở tài khoản')).toBeInTheDocument();
    expect(screen.getByText('Liên kết ngân hàng')).toBeInTheDocument();
    expect(screen.getByText('Nạp tiền vào ví')).toBeInTheDocument();
    expect(screen.getByText('Khám phá dịch vụ')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Mở tài khoản'));
    expect(onItem).toHaveBeenCalledWith('kyc', 'Mở tài khoản');
  });

  it('SecurityNotice render khiên và logo chứng chỉ', () => {
    const onLearnMore = vi.fn();
    render(<SecurityNotice onLearnMore={onLearnMore} />);
    expect(
      screen.getByText(/An toàn tài sản & Bảo mật thông tin của bạn là ưu tiên hàng đầu của MoMo\./)
    ).toBeInTheDocument();
    expect(screen.getByText('Tìm hiểu thêm')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Tìm hiểu thêm'));
    expect(onLearnMore).toHaveBeenCalled();
  });

  it('FeedbackBanner render dòng góp ý cải thiện với link xanh', () => {
    const onFeedback = vi.fn();
    render(<FeedbackBanner onFeedbackClick={onFeedback} />);
    expect(screen.getByText(/Giúp MoMo cải thiện nội dung phù hợp với bạn\./)).toBeInTheDocument();
    expect(screen.getByText('Góp ý ngay.')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Góp ý ngay.'));
    expect(onFeedback).toHaveBeenCalled();
  });
});
