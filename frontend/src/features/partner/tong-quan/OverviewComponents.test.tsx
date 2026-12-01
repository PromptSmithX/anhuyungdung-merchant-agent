import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import overviewFixture from '@/data/mock/fixtures/merchant-api/overview.json';
import { RevenueTodayCard } from './RevenueTodayCard';
import { RecentActivityCard } from './RecentActivityCard';
import { FinanceAssistantCard } from './FinanceAssistantCard';
import { BankWithdrawCard } from './BankWithdrawCard';
import { BusinessReserveSection } from './BusinessReserveSection';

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
});
