import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { formatPercent } from '@/lib/format';
import { LedgerResponseSchema, type Heatmap } from '@/contracts';
import ledgerMonthRaw from '@/data/mock/fixtures/merchant-api/ledger-month.json';
import { SameWeekdayChart } from './SameWeekdayChart';
import { WeekdayHourHeatmap } from './WeekdayHourHeatmap';
import { CustomerAttentionCard } from './CustomerAttentionCard';
import { OffMomoRecordRow } from './OffMomoRecordRow';
import { PeriodChips } from './PeriodChips';
import { ReportBanner } from './ReportBanner';
import { CustomRangeSheet } from './CustomRangeSheet';

const ledgerMonth = LedgerResponseSchema.parse(ledgerMonthRaw).data!;

afterEach(() => {
  cleanup();
});

describe('SameWeekdayChart', () => {
  it('renders 9 bars from fixture, selected bar has aria-pressed, click calls onSelectDate with ISO date, and shows "Trung vị"', () => {
    const onSelectDate = vi.fn();
    render(
      <SameWeekdayChart
        data={ledgerMonth.sameWeekday}
        selectedDate="2026-11-30"
        onSelectDate={onSelectDate}
      />
    );

    const bars = screen.getAllByRole('button');
    expect(bars).toHaveLength(9);

    const selectedBar = screen.getByRole('button', { name: /30\/11:/ });
    expect(selectedBar).toHaveAttribute('aria-pressed', 'true');

    const prevBar = screen.getByRole('button', { name: /23\/11:/ });
    expect(prevBar).toHaveAttribute('aria-pressed', 'false');

    expect(screen.getByText('Trung vị 8,14 triệu')).toBeInTheDocument();
    expect(screen.getByText('Thứ Hai')).toBeInTheDocument();
    expect(
      screen.getByText('9 ngày Thứ Hai gần nhất · Giá trị thanh toán ghi nhận (triệu đồng)')
    ).toBeInTheDocument();

    // Dense (>= 8 bars) renders both compact 1-decimal label (for <320px container) and 2-decimal label
    expect(screen.getByText('8,8')).toBeInTheDocument();
    expect(screen.getByText('8,79')).toBeInTheDocument();
    expect(screen.getByText('8,8').parentElement).toHaveClass('font-bold');

    fireEvent.click(prevBar);
    expect(onSelectDate).toHaveBeenCalledWith('2026-11-23');
  });

  it('renders only 2-decimal labels when fewer than 8 bars are shown', () => {
    const base = ledgerMonth.sameWeekday!;
    render(
      <SameWeekdayChart
        data={{
          ...base,
          points: base.points.slice(-5),
        }}
        selectedDate="2026-11-30"
        onSelectDate={() => {}}
      />
    );

    expect(screen.getByText('8,79')).toBeInTheDocument();
    expect(screen.queryByText('8,8')).not.toBeInTheDocument();
  });

  it('hides median line when baselineMedian is null and shows excludedDates footnote', () => {
    const base = ledgerMonth.sameWeekday!;
    render(
      <SameWeekdayChart
        data={{
          ...base,
          baselineMedian: null,
          excludedDates: [{ date: '2026-09-28', reason: 'missing' }],
        }}
        selectedDate="2026-11-30"
        onSelectDate={() => {}}
      />
    );

    expect(screen.queryByText(/Trung vị/)).not.toBeInTheDocument();
    expect(screen.getByText(/Đã loại 1 ngày thiếu dữ liệu: 28\/09/)).toBeInTheDocument();
  });

  it('renders loading, empty, and error states', () => {
    const { rerender } = render(
      <SameWeekdayChart data={null} selectedDate="2026-11-30" onSelectDate={() => {}} loading />
    );
    expect(screen.getByLabelText('So sánh cùng thứ')).toHaveAttribute('aria-busy', 'true');

    rerender(
      <SameWeekdayChart data={null} selectedDate="2026-11-30" onSelectDate={() => {}} />
    );
    expect(screen.getByText('Chưa có dữ liệu cùng thứ')).toBeInTheDocument();

    rerender(
      <SameWeekdayChart
        data={null}
        selectedDate="2026-11-30"
        onSelectDate={() => {}}
        error="Lỗi tải dữ liệu"
      />
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Lỗi tải dữ liệu');
  });
});

describe('WeekdayHourHeatmap', () => {
  it('renders distinct labels for zero vs no_coverage vs closed, updates detail line on tap, and displays peak text', () => {
    const baseHeatmap = ledgerMonth.heatmap!;
    const customHeatmap: Heatmap = {
      ...baseHeatmap,
      cells: baseHeatmap.cells.map((cell) => {
        if (cell.isoWeekday === 2 && cell.hourStart === 12) {
          return {
            ...cell,
            state: 'zero',
            paymentValue: 0,
            transactionCount: 0,
            avgPaymentValuePerObservedDay: 0,
            avgTransactionCountPerObservedDay: 0,
            intensity: 0,
          };
        }
        if (cell.isoWeekday === 4 && cell.hourStart === 12) {
          return {
            ...cell,
            state: 'no_coverage',
            observedDays: 0,
            avgPaymentValuePerObservedDay: null,
            avgTransactionCountPerObservedDay: null,
            intensity: null,
          };
        }
        if (cell.isoWeekday === 5 && cell.hourStart === 18) {
          return {
            ...cell,
            state: 'closed',
            observedDays: 0,
            avgPaymentValuePerObservedDay: null,
            avgTransactionCountPerObservedDay: null,
            intensity: null,
          };
        }
        return cell;
      }),
    };

    const onSelectCell = vi.fn();
    const onAsk = vi.fn();

    render(
      <WeekdayHourHeatmap
        data={customHeatmap}
        onSelectCell={onSelectCell}
        onAsk={onAsk}
      />
    );

    // Peak text present initially
    expect(
      screen.getByText('Chạm vào một ô để xem chi tiết khung giờ · Cao nhất: T7 · 15h–18h')
    ).toBeInTheDocument();
    expect(screen.getByText('01/11 – 30/11')).toBeInTheDocument();

    // Zero vs no_coverage vs closed have distinct accessible labels
    const zeroCell = screen.getByRole('button', { name: 'T3 · 12h–15h: 0đ (0 giao dịch)' });
    const noCoverageCell = screen.getByRole('button', { name: 'T5 · 12h–15h: Thiếu dữ liệu' });
    const closedCell = screen.getByRole('button', { name: 'T6 · 18h–21h: Ngoài giờ mở cửa' });
    expect(zeroCell).toBeInTheDocument();
    expect(noCoverageCell).toBeInTheDocument();
    expect(closedCell).toBeDisabled();

    // Tap observed cell -> updates detail line and calls onSelectCell
    const observedCell = screen.getByRole('button', { name: /T2 · 06h–09h: trung bình/ });
    fireEvent.click(observedCell);
    expect(onSelectCell).toHaveBeenCalledWith(
      expect.objectContaining({ isoWeekday: 1, hourStart: 6, state: 'observed' })
    );
    expect(
      screen.getByText(/T2 · 06h–09h: trung bình 1\.141\.200đ\/ngày \(10 GD\/ngày\) · 5 ngày có dữ liệu/)
    ).toBeInTheDocument();

    // Tap no_coverage cell -> updates detail line
    fireEvent.click(noCoverageCell);
    expect(screen.getByText('T5 · 12h–15h: Thiếu dữ liệu')).toBeInTheDocument();

    // Tap zero cell -> updates detail line
    fireEvent.click(zeroCell);
    expect(screen.getByText('T3 · 12h–15h: 0đ (0 giao dịch)')).toBeInTheDocument();

    // Outline CTA
    fireEvent.click(screen.getByRole('button', { name: 'Hỏi Moni về biểu đồ này' }));
    expect(onAsk).toHaveBeenCalledTimes(1);
  });

  it('renders loading, empty, and error states', () => {
    const { rerender } = render(<WeekdayHourHeatmap data={null} loading />);
    expect(screen.getByLabelText('Thứ × giờ')).toHaveAttribute('aria-busy', 'true');

    rerender(<WeekdayHourHeatmap data={null} />);
    expect(screen.getByText('Chưa có dữ liệu khung giờ')).toBeInTheDocument();

    rerender(<WeekdayHourHeatmap data={null} error="Lỗi bản đồ nhiệt" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Lỗi bản đồ nhiệt');
  });
});

describe('CustomerAttentionCard', () => {
  it('shows 48, 444, formatted coverage (67,4% for 0.6735), and no hard-coded 85%', () => {
    const onAsk = vi.fn();
    render(
      <CustomerAttentionCard
        data={{
          ...ledgerMonth.customers!,
          identificationCoverage: 0.6735,
        }}
        onAsk={onAsk}
      />
    );

    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText(/trên 444 người thanh toán đủ dữ liệu/)).toBeInTheDocument();
    expect(
      screen.getByText(
        `${formatPercent(0.6735 * 100)} giao dịch có định danh · Cửa sổ 180 ngày`
      )
    ).toBeInTheDocument();
    expect(screen.queryByText(/85%/)).not.toBeInTheDocument();
    expect(screen.getByText(/không phải xác suất rời bỏ/i)).toBeInTheDocument();
    expect(screen.getByText(/người thanh toán chưa chắc là người mua/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Tìm hiểu nhóm khách này' }));
    expect(onAsk).toHaveBeenCalledTimes(1);
  });

  it('renders fixture value from ledger-month.json cleanly', () => {
    render(<CustomerAttentionCard data={ledgerMonth.customers} onAsk={() => {}} />);
    expect(screen.getByText('48')).toBeInTheDocument();
    expect(screen.getByText(/67,3% giao dịch có định danh/)).toBeInTheDocument();
  });

  it('renders loading, empty, and error states', () => {
    const { rerender } = render(<CustomerAttentionCard data={null} loading />);
    expect(screen.getByLabelText('Khách hàng cần quan tâm')).toHaveAttribute('aria-busy', 'true');

    rerender(<CustomerAttentionCard data={null} />);
    expect(screen.getByText('Chưa đủ dữ liệu khách hàng')).toBeInTheDocument();

    rerender(<CustomerAttentionCard data={null} error="Lỗi khách hàng" />);
    expect(screen.getByRole('alert')).toHaveTextContent('Lỗi khách hàng');
  });
});

describe('CustomRangeSheet', () => {
  it('rejects >180 days, rejects end before start, and emits endDateExclusive = end + 1 day when valid', () => {
    const onApply = vi.fn();
    const onClose = vi.fn();

    render(
      <CustomRangeSheet
        open={true}
        minDate="2026-05-01"
        maxDateInclusive="2026-11-30"
        initialStartDate="2026-11-01"
        initialEndDate="2026-11-30"
        onApply={onApply}
        onClose={onClose}
      />
    );

    const startInput = screen.getByLabelText('Từ ngày');
    const endInput = screen.getByLabelText('Đến ngày');
    const applyBtn = screen.getByRole('button', { name: 'Áp dụng' });

    // > 180 days: 2026-05-01 to 2026-11-30 = 214 days
    fireEvent.change(startInput, { target: { value: '2026-05-01' } });
    fireEvent.change(endInput, { target: { value: '2026-11-30' } });
    fireEvent.click(applyBtn);

    expect(onApply).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/tối đa 180 ngày/i);

    // End before start
    fireEvent.change(startInput, { target: { value: '2026-11-20' } });
    fireEvent.change(endInput, { target: { value: '2026-11-10' } });
    fireEvent.click(applyBtn);

    expect(onApply).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent(/không được trước ngày bắt đầu/i);

    // Valid range -> endDateExclusive = end + 1 day
    fireEvent.change(startInput, { target: { value: '2026-10-01' } });
    fireEvent.change(endInput, { target: { value: '2026-11-30' } });
    fireEvent.click(applyBtn);

    expect(onApply).toHaveBeenCalledWith({
      startDate: '2026-10-01',
      endDateExclusive: '2026-12-01',
    });

    // Close button
    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('OffMomoRecordRow, PeriodChips, and ReportBanner', () => {
  it('OffMomoRecordRow renders copy and triggers onClick', () => {
    const onClick = vi.fn();
    render(<OffMomoRecordRow onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: /Ghi nhận khoản thu \/ chi ngoài MoMo/ }));
    expect(screen.getByText('Quản lý dòng tiền cửa hàng tập trung')).toBeInTheDocument();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('PeriodChips supports all 4 periods and customLabel', () => {
    const onSelectPeriod = vi.fn();
    render(
      <PeriodChips
        selectedPeriod="custom"
        customLabel="01/10 – 30/11"
        onSelectPeriod={onSelectPeriod}
      />
    );

    expect(screen.getByRole('tab', { name: 'Hôm nay' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tab', { name: 'Tuần này' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tab', { name: 'Tháng này' })).toHaveAttribute('aria-selected', 'false');
    const customTab = screen.getByRole('tab', { name: '01/10 – 30/11' });
    expect(customTab).toHaveAttribute('aria-selected', 'true');

    fireEvent.click(screen.getByRole('tab', { name: 'Hôm nay' }));
    expect(onSelectPeriod).toHaveBeenCalledWith('today');
  });

  it('ReportBanner supports all periods and label override', () => {
    const onViewReport = vi.fn();
    const { rerender } = render(<ReportBanner period="week" onViewReport={onViewReport} />);
    expect(screen.getByText('Báo cáo tuần trước đã có')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Xem ngay' }));
    expect(onViewReport).toHaveBeenCalledTimes(1);

    rerender(
      <ReportBanner period="custom" label="Báo cáo kỳ tùy chỉnh" onViewReport={onViewReport} />
    );
    expect(screen.getByText('Báo cáo kỳ tùy chỉnh')).toBeInTheDocument();
  });
});
