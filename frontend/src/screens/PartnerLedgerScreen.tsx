import { useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { PartnerLayout, PartnerHeader } from '@/features/partner';
import {
  DEFAULT_REFERENCE_DATE,
  formatRevenueDayLabel,
  formatRevenueWeekLabel,
  formatRevenueMonthLabel,
  PeriodChips,
  RevenueSummary,
  ReportBanner,
  ExpandNotch,
  AskAiBox,
  LedgerCalendar,
  TransactionSearch,
  LedgerEmptyState,
  RecordTransactionFab,
  type LedgerPeriod,
  type AiSuggestionItem,
} from '@/features/partner';

export function PartnerLedgerScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, host: toastHost } = useFrameToast();

  const queryPeriod = searchParams.get('period');
  const initialPeriod: LedgerPeriod =
    queryPeriod === 'today' || queryPeriod === 'month' || queryPeriod === 'custom'
      ? queryPeriod
      : 'week';

  const [period, setPeriod] = useState<LedgerPeriod>(initialPeriod);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isMasked, setIsMasked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMonthCollapsed, setIsMonthCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Tính nhãn hiển thị doanh thu
  let revenueLabel: string;
  if (selectedDate && period !== 'today') {
    revenueLabel = formatRevenueDayLabel(selectedDate);
  } else if (period === 'today') {
    revenueLabel = formatRevenueDayLabel(DEFAULT_REFERENCE_DATE);
  } else if (period === 'month') {
    revenueLabel = formatRevenueMonthLabel(DEFAULT_REFERENCE_DATE);
  } else {
    revenueLabel = formatRevenueWeekLabel(DEFAULT_REFERENCE_DATE);
  }

  const handleSelectPeriod = (newPeriod: LedgerPeriod) => {
    if (newPeriod === 'custom') {
      comingSoon('Tùy chỉnh');
      return;
    }
    setPeriod(newPeriod);
    setSelectedDate(null);
  };

  const handleSelectDate = (dateString: string) => {
    if (selectedDate === dateString) {
      // Bấm lần nữa để bỏ chọn ngày cụ thể
      setSelectedDate(null);
    } else {
      setSelectedDate(dateString);
    }
  };

  const handleAiSuggestion = (item: AiSuggestionItem) => {
    comingSoon(item.line1 + ' ' + item.line2Bold);
  };

  return (
    <PartnerLayout
      activePath="/doi-tac/so-thu-chi"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
      header={
        <PartnerHeader
          mode="title"
          title="Sổ thu chi"
          gradient="blue"
          scrollContainerRef={scrollRef}
          onBack={() => navigate('/')}
          onHome={() => navigate('/')}
          onSupport={() => comingSoon('Hỗ trợ')}
        />
      }
      overlay={
        <div className="absolute bottom-4 right-4 z-20 pointer-events-auto">
          <RecordTransactionFab onClick={() => comingSoon('Ghi chép giao dịch')} />
        </div>
      }
    >
      {/* Khối nền trắng trên cùng: Chips khoảng thời gian + Khối Doanh thu + Banner Mới + Notch Mở rộng */}
      <div className="w-full bg-surface pb-4 shadow-xs">
        {/* Hàng chip khoảng thời gian */}
        <PeriodChips
          selectedPeriod={period}
          onSelectPeriod={handleSelectPeriod}
        />

        {/* Khối doanh thu */}
        <RevenueSummary
          label={revenueLabel}
          amount={0}
          isMasked={isMasked}
          onToggleMask={() => setIsMasked(!isMasked)}
        />

        {/* Banner "Mới" (chỉ hiển thị ở Tuần này và Tháng này) */}
        {period !== 'today' && (
          <ReportBanner
            period={period === 'month' ? 'month' : 'week'}
            referenceDate={DEFAULT_REFERENCE_DATE}
            onViewReport={() => comingSoon('Báo cáo')}
          />
        )}

        {/* Tab thang Mở rộng */}
        <ExpandNotch
          isExpanded={isExpanded}
          onToggle={() => setIsExpanded(!isExpanded)}
        />
      </div>

      {/* Thân trang trên nền xám bg */}
      <div className="flex-1 flex flex-col gap-3.5 pb-24">
        {/* Khung hỏi AI */}
        <AskAiBox
          period={period}
          onAskAi={() => comingSoon('Trợ lý AI')}
          onSelectSuggestion={handleAiSuggestion}
        />

        {/* Lịch (không có ở Hôm nay) */}
        {period !== 'today' && (
          <LedgerCalendar
            period={period === 'month' ? 'month' : 'week'}
            selectedDate={selectedDate}
            onSelectDate={handleSelectDate}
            referenceDate={DEFAULT_REFERENCE_DATE}
            todayStr={DEFAULT_REFERENCE_DATE}
            isMonthCollapsed={isMonthCollapsed}
            onToggleMonthCollapse={() => setIsMonthCollapsed(!isMonthCollapsed)}
          />
        )}

        {/* Thẻ trắng: Tìm kiếm giao dịch + Trạng thái rỗng */}
        <div className="w-full px-4 select-none">
          <div className="w-full bg-surface rounded-2xl p-3.5 border border-border/60 shadow-card flex flex-col">
            <TransactionSearch
              value={searchQuery}
              onChange={setSearchQuery}
              onReconcileClick={() => comingSoon('Xem đối soát')}
            />
            <LedgerEmptyState />
          </div>
        </div>

        {/* Huy hiệu Dữ liệu mô phỏng */}
        <div className="py-2 flex justify-center">
          <SimulatedDataBadge />
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerLedgerScreen;
