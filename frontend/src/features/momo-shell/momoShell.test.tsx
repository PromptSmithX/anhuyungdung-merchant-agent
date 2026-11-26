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
  it('TopActions render đủ 4 nút tiện ích và bắt sự kiện click', () => {
    const onClick = vi.fn();
    render(<TopActions onActionClick={onClick} />);
    expect(screen.getByText('Nạp/Rút')).toBeInTheDocument();
    expect(screen.getByText('Nhận tiền')).toBeInTheDocument();
    expect(screen.getByText('QR Thanh toán')).toBeInTheDocument();
    expect(screen.getByText('Ví tiện ích')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Nạp/Rút'));
    expect(onClick).toHaveBeenCalledWith('topup', 'Nạp/Rút');
  });

  it('WalletStrip hiển thị 3 cột và toggle số dư', () => {
    const onAction = vi.fn();
    render(<WalletStrip onActionClick={onAction} />);
    expect(screen.getByText('Ví MoMo')).toBeInTheDocument();
    expect(screen.getByText('Ví Trả Sau')).toBeInTheDocument();
    expect(screen.getByText('Túi Thần Tài')).toBeInTheDocument();
    expect(screen.getByText('••••••••')).toBeInTheDocument();

    const eyeBtn = screen.getByLabelText('Hiện số dư');
    fireEvent.click(eyeBtn);
    expect(screen.getByText('1.250.000đ')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Trung Tâm Tài Chính của bạn'));
    expect(onAction).toHaveBeenCalledWith('finance_center');
  });

  it('QuickActionsGrid render 12 tiện ích đúng nhãn', () => {
    const onAction = vi.fn();
    render(<QuickActionsGrid onActionClick={onAction} />);
    expect(screen.getByText('Chuyển tiền')).toBeInTheDocument();
    expect(screen.getByText('Data 4G/5G')).toBeInTheDocument();
    expect(screen.getByText('Cộng đồng')).toBeInTheDocument();
    expect(screen.getByText(/Mua vé/)).toBeInTheDocument();
    expect(screen.getByText(/Xem thêm/)).toBeInTheDocument();

    fireEvent.click(screen.getByText('Chuyển tiền'));
    expect(onAction).toHaveBeenCalledWith('transfer', 'Chuyển tiền');
  });

  it('RecommendedServices render các đề xuất tài chính', () => {
    const onAction = vi.fn();
    render(<RecommendedServices onItemClick={onAction} />);
    expect(screen.getByText('MoMo đề xuất')).toBeInTheDocument();
    expect(screen.getByText('Vay Nhanh')).toBeInTheDocument();
    expect(screen.getByText('Đầu tư Quỹ')).toBeInTheDocument();
    expect(screen.getByText('Điểm tín dụng')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Vay Nhanh'));
    expect(onAction).toHaveBeenCalledWith('quick_loan', 'Vay Nhanh');
  });

  it('PromoBanner render banner sự kiện với nút Vào xem', () => {
    const onPromo = vi.fn();
    render(<PromoBanner onPromoClick={onPromo} />);
    expect(screen.getByText('Có thể bạn quan tâm')).toBeInTheDocument();
    expect(screen.getByText('Ưu đãi đặc quyền')).toBeInTheDocument();
    expect(screen.getAllByText('Vào xem').length).toBeGreaterThan(0);
  });

  it('MovieCarousel render danh sách phim rạp và rating sao', () => {
    const onMovie = vi.fn();
    render(<MovieCarousel onMovieClick={onMovie} />);
    expect(screen.getByText(/Đáng xem tuần này/)).toBeInTheDocument();
    expect(screen.getByText('Thám Tử Siêu Phàm')).toBeInTheDocument();
    expect(screen.getByText('Gia Đình Hạnh Phúc')).toBeInTheDocument();
    expect(screen.getAllByText('16+').length).toBeGreaterThan(0);

    fireEvent.click(screen.getByText('Thám Tử Siêu Phàm'));
    expect(onMovie).toHaveBeenCalledWith('movie_detective', 'Thám Tử Siêu Phàm');
  });

  it('OnboardingChecklist render 4 bước làm quen', () => {
    const onItem = vi.fn();
    render(<OnboardingChecklist onItemClick={onItem} />);
    expect(screen.getByText('Bắt đầu với MoMo')).toBeInTheDocument();
    expect(screen.getByText('Xác thực tài khoản')).toBeInTheDocument();
    expect(screen.getByText('Liên kết ngân hàng')).toBeInTheDocument();
    expect(screen.getByText('Nạp tiền vào MoMo')).toBeInTheDocument();
    expect(screen.getByText('Khám phá dịch vụ')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Xác thực tài khoản'));
    expect(onItem).toHaveBeenCalledWith('kyc', 'Xác thực tài khoản');
  });

  it('SecurityNotice render khiên và logo chứng chỉ', () => {
    const onLearnMore = vi.fn();
    render(<SecurityNotice onLearnMore={onLearnMore} />);
    expect(screen.getByText('Bảo chứng an toàn theo chuẩn quốc tế')).toBeInTheDocument();
    expect(screen.getByText('Tìm hiểu thêm')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Tìm hiểu thêm'));
    expect(onLearnMore).toHaveBeenCalled();
  });

  it('FeedbackBanner render dòng góp ý cải thiện', () => {
    const onFeedback = vi.fn();
    render(<FeedbackBanner onFeedbackClick={onFeedback} />);
    expect(screen.getByText('Góp ý ngay.')).toBeInTheDocument();

    fireEvent.click(screen.getByText('Góp ý ngay.'));
    expect(onFeedback).toHaveBeenCalled();
  });
});
