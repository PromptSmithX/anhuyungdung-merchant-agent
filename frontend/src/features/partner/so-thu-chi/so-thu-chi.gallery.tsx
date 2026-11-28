import { useState } from 'react';
import { PeriodChips } from './PeriodChips';
import { RevenueSummary } from './RevenueSummary';
import { ReportBanner } from './ReportBanner';
import { ExpandNotch } from './ExpandNotch';
import { AskAiBox } from './AskAiBox';
import { LedgerCalendar } from './LedgerCalendar';
import { TransactionSearch } from './TransactionSearch';
import { LedgerEmptyState } from './LedgerEmptyState';
import { RecordTransactionFab } from './RecordTransactionFab';
import type { LedgerPeriod } from './data';

export function SoThuChiGallery() {
  const [period, setPeriod] = useState<LedgerPeriod>('week');
  const [isMasked, setIsMasked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>('2026-11-27');
  const [isMonthCollapsed, setIsMonthCollapsed] = useState(false);

  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile bg-bg min-h-screen">
      <div>
        <h2 className="text-heading font-bold text-text">Sổ thu chi Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          Các thành phần giao diện của tab Sổ thu chi Đối tác MoMo
        </p>
      </div>

      {/* 1. PeriodChips */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">1. Hàng chip khoảng thời gian</span>
        <div className="border border-border rounded-xl overflow-hidden bg-surface">
          <PeriodChips selectedPeriod={period} onSelectPeriod={setPeriod} />
        </div>
      </div>

      {/* 2. RevenueSummary */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">2. Khối tóm tắt doanh thu</span>
        <div className="border border-border rounded-xl p-4 bg-surface">
          <RevenueSummary
            label="Doanh thu tuần 23/11 - 29/11"
            amount={0}
            isMasked={isMasked}
            onToggleMask={() => setIsMasked(!isMasked)}
          />
        </div>
      </div>

      {/* 3. ReportBanner */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">3. Banner "Mới"</span>
        <div className="border border-border rounded-xl p-2 bg-surface flex flex-col gap-3">
          <ReportBanner period="week" onViewReport={() => {}} />
          <ReportBanner period="month" referenceDate="2026-11-27" onViewReport={() => {}} />
        </div>
      </div>

      {/* 4. ExpandNotch */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">4. Tab thang Mở rộng</span>
        <div className="border border-border rounded-xl bg-surface pb-6">
          <ExpandNotch
            isExpanded={isExpanded}
            onToggle={() => setIsExpanded(!isExpanded)}
          />
        </div>
      </div>

      {/* 5. AskAiBox */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">5. Khung hỏi AI</span>
        <div className="border border-border rounded-xl bg-bg p-2">
          <AskAiBox period={period} />
        </div>
      </div>

      {/* 6. LedgerCalendar */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">6. Lịch thu chi (Tuần & Tháng)</span>
        <div className="flex flex-col gap-3">
          <div className="border border-border rounded-xl bg-surface p-2">
            <LedgerCalendar
              period="week"
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
            />
          </div>
          <div className="border border-border rounded-xl bg-surface p-2">
            <LedgerCalendar
              period="month"
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              isMonthCollapsed={isMonthCollapsed}
              onToggleMonthCollapse={() => setIsMonthCollapsed(!isMonthCollapsed)}
            />
          </div>
        </div>
      </div>

      {/* 7. Search & Empty State */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">7. Tìm kiếm & Trạng thái rỗng</span>
        <div className="border border-border rounded-2xl bg-surface p-4">
          <TransactionSearch />
          <LedgerEmptyState />
        </div>
      </div>

      {/* 8. FAB Button */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">8. Nút FAB Ghi chép GD</span>
        <div className="p-4 flex justify-end bg-surface border border-border rounded-xl">
          <RecordTransactionFab onClick={() => {}} />
        </div>
      </div>
    </div>
  );
}

export default SoThuChiGallery;
