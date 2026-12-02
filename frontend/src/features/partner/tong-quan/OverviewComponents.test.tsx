import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { CustomerAttention, GoldenHour } from '@/contracts';
import overviewFixture from '@/data/mock/fixtures/merchant-api/overview.json';
import { RevenueTodayCard } from './RevenueTodayCard';
import { RecentActivityCard } from './RecentActivityCard';
import { FinanceAssistantCard } from './FinanceAssistantCard';
import { BankWithdrawCard } from './BankWithdrawCard';
import { BusinessReserveSection } from './BusinessReserveSection';
import { MoniOnboardingSheet } from './MoniOnboardingSheet';

describe('Partner Tổng quan components data binding', () => {
  const data = overviewFixture.data;

  it('RevenueTodayCard hiển thị 8.793.000đ và 66 giao dịch từ fixture, ẩn/hiện bằng ••••••••', () => {
    render(
      <RevenueTodayCard
        amount={data.today.totals.paymentValue}
        transactionCount={data.today.totals.transactionCount}
        snapshotLabel={data.snapshot.label}
      />
    );

    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
    expect(screen.getByTestId('revenue-today-amount')).not.toHaveClass('truncate');
    expect(screen.getByTestId('revenue-today-count')).toHaveTextContent('66');
    expect(screen.getByText('giao dịch')).toBeInTheDocument();
    expect(screen.getByText('Tổng tài sản')).toBeInTheDocument();
    expect(screen.getByText('Khoản cần trả')).toBeInTheDocument();
    expect(screen.getByTestId('overview-snapshot-label')).toHaveTextContent(
      'Dữ liệu mô phỏng · đến 30/11/2026'
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ẩn doanh thu' }));
    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('••••••••');
    expect(screen.getByTestId('revenue-today-count')).toHaveTextContent('•••');

    fireEvent.click(screen.getByRole('button', { name: 'Hiện doanh thu' }));
    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('8.793.000đ');
  });

  it('RevenueTodayCard hiển thị trạng thái loading và error có retry', () => {
    const onRetry = vi.fn();
    const { rerender } = render(<RevenueTodayCard loading />);
    expect(screen.getByLabelText('Đang tải doanh thu hôm nay')).toBeInTheDocument();

    rerender(<RevenueTodayCard error="Lỗi tải dữ liệu" onRetry={onRetry} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Lỗi tải dữ liệu');
    fireEvent.click(screen.getByRole('button', { name: 'Thử lại' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('FinanceAssistantCard hiển thị các cột T08..T11 và wording trung tính khi tăng trưởng âm', () => {
    const onAnalyze = vi.fn();
    render(
      <FinanceAssistantCard
        monthLabel={data.month.label}
        monthRevenue={data.month.totals.paymentValue}
        previousMonthGrowthRate={data.month.previousMonthGrowthRate}
        bars={data.month.bars}
        onAnalyze={onAnalyze}
      />
    );

    for (const label of ['T08', 'T09', 'T10', 'T11']) {
      expect(screen.getByTestId(`finance-bar-${label}`)).toBeInTheDocument();
    }

    const summary = screen.getByTestId('finance-assistant-summary');
    expect(summary).toHaveTextContent('Doanh thu tháng 11 là 270.883.000đ, giảm 6,3% so với tháng trước');

    fireEvent.click(screen.getByRole('button', { name: /Hỏi Moni phân tích/ }));
    expect(onAnalyze).toHaveBeenCalledTimes(1);
  });

  it('FinanceAssistantCard bỏ câu tăng trưởng khi previousMonthGrowthRate = null và hiển thị tăng khi dương', () => {
    const { rerender } = render(
      <FinanceAssistantCard
        monthLabel="tháng 11"
        monthRevenue={270883000}
        previousMonthGrowthRate={null}
      />
    );

    expect(screen.getByTestId('finance-assistant-summary')).toHaveTextContent(
      /^Doanh thu tháng 11 là 270\.883\.000đ$/
    );

    rerender(
      <FinanceAssistantCard
        monthLabel="tháng 11"
        monthRevenue={270883000}
        previousMonthGrowthRate={0.125}
      />
    );
    expect(screen.getByTestId('finance-assistant-summary')).toHaveTextContent(
      'Doanh thu tháng 11 là 270.883.000đ, tăng 12,5% so với tháng trước'
    );
  });

  it('RecentActivityCard hỗ trợ đầy đủ items, link /doi-tac/so-thu-chi, empty, unsupported, loading và error', () => {
    const { rerender } = render(
      <MemoryRouter>
        <RecentActivityCard
          items={[
            ...data.recentPayments.items.slice(0, 1),
            {
              transactionAt: '2026-11-29T10:15:00Z',
              localDate: '2026-11-29',
              localTime: '17:15',
              amount: 120000,
              channelLabel: 'Nhận tiền qua QR',
            },
          ]}
          supported={true}
          referenceDate="2026-11-30"
        />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: 'Xem tất cả' })).toHaveAttribute(
      'href',
      '/doi-tac/so-thu-chi'
    );
    expect(screen.getByText('19:59 · Hôm nay')).toBeInTheDocument();
    expect(screen.getByText('+91.000đ')).toBeInTheDocument();
    expect(screen.getByText('17:15 · 29/11')).toBeInTheDocument();
    expect(screen.getByText('+120.000đ')).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <RecentActivityCard supported={false} items={[]} />
      </MemoryRouter>
    );
    expect(
      screen.getByText('Chưa hỗ trợ xem danh sách giao dịch trong bản demo')
    ).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <RecentActivityCard supported={true} items={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Chưa có giao dịch hôm nay')).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <RecentActivityCard loading />
      </MemoryRouter>
    );
    expect(screen.getByLabelText('Đang tải hoạt động gần đây')).toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <RecentActivityCard error="Mất kết nối" />
      </MemoryRouter>
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Mất kết nối');
  });

  it('BankWithdrawCard và BusinessReserveSection render đúng copy tĩnh và gọi callback', () => {
    const onWithdrawMomo = vi.fn();
    const onSelectItem = vi.fn();
    render(
      <>
        <BankWithdrawCard
          momoWalletAmount={4200000}
          pocketAmount={12200000}
          freeLimitRemaining={45800000}
          onWithdrawMomo={onWithdrawMomo}
        />
        <BusinessReserveSection onSelectItem={onSelectItem} />
      </>
    );

    expect(screen.getByText('Rút tiền về ngân hàng')).toBeInTheDocument();
    expect(screen.getByText('4.200.000đ')).toBeInTheDocument();
    expect(screen.getByText('12.200.000đ')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Từ Ví MoMo'));
    expect(onWithdrawMomo).toHaveBeenCalledTimes(1);

    expect(screen.getByText('Khoản dự phòng kinh doanh')).toBeInTheDocument();
    expect(screen.getByText('Ví Trả Sau')).toBeInTheDocument();
    expect(screen.getByText('Tạm ứng linh hoạt')).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Xem chi tiết' })[0]);
    expect(onSelectItem).toHaveBeenCalledTimes(1);
  });

  it('RevenueTodayCard eye toggle dùng stopPropagation và không kích hoạt onCardClick', () => {
    const onCardClick = vi.fn();
    render(
      <RevenueTodayCard
        amount={data.today.totals.paymentValue}
        transactionCount={data.today.totals.transactionCount}
        onCardClick={onCardClick}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Ẩn doanh thu' }));
    expect(screen.getByTestId('revenue-today-amount')).toHaveTextContent('••••••••');
    expect(onCardClick).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId('revenue-today-amount'));
    expect(onCardClick).toHaveBeenCalledTimes(1);
  });

  it('RecentActivityCard chỉ hiện 3 giao dịch đầu, bấm Xem thêm/Thu gọn để mở rộng và thu gọn', () => {
    render(
      <MemoryRouter>
        <RecentActivityCard
          items={data.recentPayments.items}
          supported={true}
          referenceDate={data.snapshot.referenceLocalDate}
        />
      </MemoryRouter>
    );

    // Mục thứ 1 hiển thị, mục thứ 10 (18:30) ẩn khi chưa mở rộng
    expect(screen.getByText('19:59 · Hôm nay')).toBeInTheDocument();
    expect(screen.queryByText('18:30 · Hôm nay')).not.toBeInTheDocument();

    const toggleBtn = screen.getByRole('button', { name: 'Xem thêm' });
    fireEvent.click(toggleBtn);
    expect(screen.getByText('18:30 · Hôm nay')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thu gọn' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Thu gọn' }));
    expect(screen.queryByText('18:30 · Hôm nay')).not.toBeInTheDocument();
  });

  it('RecentActivityCard ẩn nút Xem thêm khi có <= 3 giao dịch', () => {
    render(
      <MemoryRouter>
        <RecentActivityCard
          items={data.recentPayments.items.slice(0, 3)}
          supported={true}
          referenceDate={data.snapshot.referenceLocalDate}
        />
      </MemoryRouter>
    );

    expect(screen.queryByRole('button', { name: 'Xem thêm' })).not.toBeInTheDocument();
  });

  it('MoniOnboardingSheet hỗ trợ 3 slide, dữ liệu goldenHour/customers/null, dot, swipe và CTA', () => {
    const onClose = vi.fn();
    const goldenHour = data.goldenHour as GoldenHour;
    const customers = data.customers as CustomerAttention;

    const { rerender } = render(
      <MoniOnboardingSheet
        open={true}
        portal={false}
        goldenHour={goldenHour}
        customers={customers}
        onClose={onClose}
      />
    );

    // Slide 1: Golden hour
    expect(screen.getByText('Khung giờ vàng hôm nay!')).toBeInTheDocument();
    expect(screen.getByText('Khung giờ 9h–12h')).toBeInTheDocument();
    expect(screen.getByTestId('golden-hour-growth-badge')).toHaveTextContent('+25%');
    expect(screen.getByTestId('golden-hour-bar-9–12h')).toHaveAttribute('data-highlighted', 'true');

    // Slide 2 via CTA
    fireEvent.click(screen.getByRole('button', { name: 'Tiếp tục' }));
    expect(screen.getByText('Tiềm năng từ khách quen')).toBeInTheDocument();
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText('24 triệu đồng')).toBeInTheDocument();
    expect(screen.getByText('67,3% giao dịch có định danh · 180 ngày')).toBeInTheDocument();

    // Slide 3 via dot
    fireEvent.click(screen.getByRole('button', { name: 'Bước 3' }));
    expect(screen.getByText('Minh hoạ')).toBeInTheDocument();
    const finalCta = screen.getByRole('button', { name: 'Khám phá Moni ngay' });
    fireEvent.click(finalCta);
    expect(onClose).toHaveBeenCalledWith(true);

    // Swipe back from slide 2 -> slide 1 (dx > 48)
    fireEvent.click(screen.getByRole('button', { name: 'Bước 2' }));
    const dialog = screen.getByRole('dialog', { name: 'Khám phá Moni AI' });
    fireEvent.touchStart(dialog, { touches: [{ clientX: 100 }] });
    fireEvent.touchEnd(dialog, { changedTouches: [{ clientX: 170 }] });
    expect(screen.getByRole('button', { name: 'Bước 1' })).toHaveAttribute('aria-pressed', 'true');

    // Null goldenHour & null customers variant
    rerender(
      <MoniOnboardingSheet
        open={true}
        portal={false}
        goldenHour={null}
        customers={null}
        onClose={onClose}
      />
    );
    expect(screen.getByText('Moni theo dõi khung giờ kinh doanh mỗi ngày')).toBeInTheDocument();
    expect(screen.queryByTestId('golden-hour-growth-badge')).not.toBeInTheDocument();
    expect(screen.queryByTestId('onboarding-customers-numbers')).not.toBeInTheDocument();
  });
});
