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
      <div className="w-full bg-surface pb-2 shadow-xs">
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

      {/* Thân trang trên nền xám bg: dải xám ~12pt dưới notch Mở rộng */}
      <div className="flex-1 flex flex-col gap-3 pt-9 pb-24">
        {/* Mảng trắng 1: Khung hỏi AI + Lịch nằm CHUNG một mảng trắng tràn hết chiều ngang (không lề, bo góc trên ~16) */}
        <div className="w-full bg-surface rounded-2xl shadow-xs flex flex-col">
          {/* Khung hỏi AI là ô viền xám nhạt bo 20, nằm trong mảng đó với lề ~8pt */}
          <div className="p-2">
            <AskAiBox
              period={period}
              onAskAi={() => comingSoon('Trợ lý AI')}
              onSelectSuggestion={handleAiSuggestion}
            />
          </div>

          {/* Lịch (không có ở Hôm nay) - nằm chung trên mảng trắng này */}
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
        </div>

        {/* Mảng trắng 2: Khối tìm kiếm + empty state cũng là mảng trắng tràn ngang (giữa các mảng là dải nền xám ~12pt) */}
        <div className="w-full bg-surface rounded-2xl shadow-xs p-3.5 flex flex-col">
          <TransactionSearch
            value={searchQuery}
            onChange={setSearchQuery}
            onReconcileClick={() => comingSoon('Xem đối soát')}
          />
          <LedgerEmptyState />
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
