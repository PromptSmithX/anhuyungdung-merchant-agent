import { useState } from 'react';
import { LedgerResponseSchema, type Heatmap } from '@/contracts';
import ledgerTodayRaw from '@/data/mock/fixtures/merchant-api/ledger-today.json';
import ledgerWeekRaw from '@/data/mock/fixtures/merchant-api/ledger-week.json';
import ledgerMonthRaw from '@/data/mock/fixtures/merchant-api/ledger-month.json';
import ledgerCustomRaw from '@/data/mock/fixtures/merchant-api/ledger-custom.json';
import { Button } from '@/ui';
import { PeriodChips } from './PeriodChips';
import { RevenueSummary } from './RevenueSummary';
import { ReportBanner } from './ReportBanner';
import { ExpandNotch } from './ExpandNotch';
import { AskAiBox } from './AskAiBox';
import { LedgerCalendar } from './LedgerCalendar';
import { TransactionSearch } from './TransactionSearch';
import { LedgerEmptyState } from './LedgerEmptyState';
import { RecordTransactionFab } from './RecordTransactionFab';
import { SameWeekdayChart } from './SameWeekdayChart';
import { LedgerBarChart } from './LedgerBarChart';
import { LedgerComparisonPortlet } from './LedgerComparisonPortlet';
import { WeekdayHourHeatmap } from './WeekdayHourHeatmap';
import { CustomerAttentionCard } from './CustomerAttentionCard';
import { OffMomoRecordRow } from './OffMomoRecordRow';
import { CustomRangeSheet, type CustomRangeSelection } from './CustomRangeSheet';
import { addLocalDays, formatDdMm } from './dateRange';
import type { LedgerPeriod } from './data';

const ledgerToday = LedgerResponseSchema.parse(ledgerTodayRaw).data!;
const ledgerWeek = LedgerResponseSchema.parse(ledgerWeekRaw).data!;
const ledgerMonth = LedgerResponseSchema.parse(ledgerMonthRaw).data!;
const ledgerCustom = LedgerResponseSchema.parse(ledgerCustomRaw).data!;

// Tạo biến thể heatmap từ ledger-custom.json để minh họa ô no_coverage (gap 10/09) và zero
const heatmapWithGap: Heatmap | null = ledgerCustom.heatmap
  ? {
      ...ledgerCustom.heatmap,
      window: {
        startLocalDate: '2026-09-01',
        endLocalDateExclusive: '2026-12-01',
      },
      cells: ledgerCustom.heatmap.cells.map((cell) => {
        if (cell.isoWeekday === 4 && cell.hourStart === 12) {
          return {
            ...cell,
            state: 'no_coverage' as const,
            observedDays: Math.max(0, cell.observedDays - 1),
            intensity: null,
          };
        }
        if (cell.isoWeekday === 2 && cell.hourStart === 12) {
          return {
            ...cell,
            state: 'zero' as const,
            paymentValue: 0,
            transactionCount: 0,
            avgPaymentValuePerObservedDay: 0,
            avgTransactionCountPerObservedDay: 0,
            intensity: 0,
          };
        }
        return cell;
      }),
    }
  : null;

export function SoThuChiGallery() {
  const [period, setPeriod] = useState<LedgerPeriod>('today');
  const [isMasked, setIsMasked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(
    ledgerMonth.snapshot.referenceLocalDate
  );
  const [chartSelectedDate, setChartSelectedDate] = useState<string>(
    ledgerMonth.sameWeekday?.targetDate ?? ledgerMonth.snapshot.referenceLocalDate
  );
  const [isMonthCollapsed, setIsMonthCollapsed] = useState(false);
  const [isRangeSheetOpen, setIsRangeSheetOpen] = useState(false);
  const [customRange, setCustomRange] = useState<CustomRangeSelection | null>(null);
  const [daySlide, setDaySlide] = useState<0 | 1>(0);
  const [recentDate, setRecentDate] = useState<string>(
    ledgerToday.recentDays?.[ledgerToday.recentDays.length - 1]?.date ??
      ledgerToday.snapshot.referenceLocalDate
  );
  const [weekKey, setWeekKey] = useState<string>(ledgerWeek.selectedBucketKey ?? '2026-11-23');
  const [monthKey, setMonthKey] = useState<string>(ledgerMonth.selectedBucketKey ?? '2026-11');
  const [lastAction, setLastAction] = useState<string>('Chưa có thao tác');

  const customLabel = customRange
    ? `${formatDdMm(customRange.startDate)} – ${formatDdMm(
        addLocalDays(customRange.endDateExclusive, -1)
      )}`
    : undefined;

  return (
    <div className="flex flex-col gap-6 p-4 max-w-mobile bg-bg min-h-screen">
      <div>
        <h2 className="text-heading font-bold text-text">Sổ thu chi Gallery</h2>
        <p className="text-caption text-text-muted mt-1">
          Các thành phần giao diện của tab Sổ thu chi Đối tác MoMo · {ledgerMonth.snapshot.label}
        </p>
        <p className="text-caption text-brand font-medium mt-1">Thao tác gần nhất: {lastAction}</p>
      </div>

      {/* 1. PeriodChips + CustomRangeSheet */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          1. Hàng chip khoảng thời gian &amp; CustomRangeSheet
        </span>
        <div className="border border-border rounded-xl overflow-hidden bg-surface">
          <PeriodChips
            selectedPeriod={period}
            customLabel={customLabel}
            onSelectPeriod={(next) => {
              setPeriod(next);
              if (next === 'custom') setIsRangeSheetOpen(true);
            }}
          />
          <div className="px-4 pb-3">
            <Button
              type="button"
              size="sm"
              variant="outline-brand"
              shape="pill"
              onClick={() => setIsRangeSheetOpen(true)}
            >
              Mở bộ chọn ngày tùy chỉnh
            </Button>
          </div>
        </div>
        <CustomRangeSheet
          open={isRangeSheetOpen}
          minDate={ledgerMonth.snapshot.startLocalDate}
          maxDateInclusive={ledgerMonth.snapshot.referenceLocalDate}
          initialStartDate={customRange?.startDate ?? '2026-11-01'}
          initialEndDate={ledgerMonth.snapshot.referenceLocalDate}
          onApply={(range) => {
            setCustomRange(range);
            setPeriod('custom');
            setIsRangeSheetOpen(false);
            setLastAction(`Áp dụng kỳ ${range.startDate} → ${range.endDateExclusive}`);
          }}
          onClose={() => setIsRangeSheetOpen(false)}
        />
      </div>

      {/* 2. SameWeekdayChart (ledger-month.json) */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          2. So sánh cùng thứ (ledger-month.json)
        </span>
        <SameWeekdayChart
          data={ledgerMonth.sameWeekday}
          selectedDate={chartSelectedDate}
          onSelectDate={(d) => {
            setChartSelectedDate(d);
            setLastAction(`Chọn ngày biểu đồ ${d}`);
          }}
        />
      </div>

      {/* 3. WeekdayHourHeatmap (ledger-month.json) */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          3. Bản đồ nhiệt Thứ × giờ (ledger-month.json)
        </span>
        <WeekdayHourHeatmap
          data={ledgerMonth.heatmap}
          onSelectCell={(cell) => {
            const wd = cell.isoWeekday === 7 ? 'CN' : `T${cell.isoWeekday + 1}`;
            setLastAction(`Chọn ô ${wd} (${cell.hourStart}h-${cell.hourEndExclusive}h)`);
          }}
          onAsk={() => setLastAction('Hỏi Moni về biểu đồ nhiệt')}
        />
      </div>

      {/* 4. WeekdayHourHeatmap với ô no_coverage (10/09) & zero */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          4. Bản đồ nhiệt với ô Thiếu dữ liệu (no_coverage) &amp; 0 GD
        </span>
        <WeekdayHourHeatmap
          data={heatmapWithGap}
          onSelectCell={(cell) => setLastAction(`Ô trạng thái ${cell.state}`)}
          onAsk={() => setLastAction('Hỏi Moni về khoảng trống dữ liệu')}
        />
      </div>

      {/* 5. CustomerAttentionCard (ledger-month.json) */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          5. Khách hàng cần quan tâm (ledger-month.json)
        </span>
        <CustomerAttentionCard
          data={ledgerMonth.customers}
          onAsk={() => setLastAction('Tìm hiểu nhóm khách này')}
        />
      </div>

      {/* 6. OffMomoRecordRow */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          6. Ghi nhận khoản thu / chi ngoài MoMo
        </span>
        <OffMomoRecordRow onClick={() => setLastAction('Mở ghi nhận ngoài MoMo')} />
      </div>

      {/* 7. ReportBanner */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">7. Banner &quot;Mới&quot;</span>
        <div className="border border-border rounded-xl p-2 bg-surface flex flex-col gap-3">
          <ReportBanner period="week" onViewReport={() => setLastAction('Xem báo cáo tuần')} />
          <ReportBanner
            period="month"
            referenceDate={ledgerMonth.snapshot.referenceLocalDate}
            onViewReport={() => setLastAction('Xem báo cáo tháng')}
          />
          <ReportBanner
            period="custom"
            label="Báo cáo kỳ tùy chỉnh đã sẵn sàng"
            onViewReport={() => setLastAction('Xem báo cáo kỳ tùy chỉnh')}
          />
        </div>
      </div>

      {/* 8. Trạng thái Loading & Error */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          8. Trạng thái Loading (Skeleton) &amp; Error
        </span>
        <SameWeekdayChart
          data={null}
          selectedDate={chartSelectedDate}
          onSelectDate={() => {}}
          loading
        />
        <WeekdayHourHeatmap data={null} loading />
        <CustomerAttentionCard data={null} loading />
        <SameWeekdayChart
          data={null}
          selectedDate={chartSelectedDate}
          onSelectDate={() => {}}
          error="Không thể tải biểu đồ lúc này."
          onRetry={() => setLastAction('Thử lại biểu đồ')}
        />
        <WeekdayHourHeatmap
          data={null}
          error="Không thể tải bản đồ nhiệt."
          onRetry={() => setLastAction('Thử lại bản đồ nhiệt')}
        />
        <CustomerAttentionCard
          data={null}
          error="Không thể tải dữ liệu khách hàng."
          onRetry={() => setLastAction('Thử lại khách hàng')}
        />
      </div>

      {/* 9. Các thành phần v2: LedgerComparisonPortlet, LedgerBarChart, RevenueSummary */}
      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">
          9. Portlet so sánh v2 (Hôm nay 2-slide / Tuần / Tháng)
        </span>
        <LedgerComparisonPortlet
          period="today"
          ledger={ledgerToday}
          daySlide={daySlide}
          onDaySlideChange={setDaySlide}
          selectedRecentDate={recentDate}
          onSelectRecentDate={(d) => {
            setRecentDate(d);
            setLastAction(`Chọn ngày gần đây ${d}`);
          }}
          selectedSameDayDate={chartSelectedDate}
          onSelectSameDayDate={(d) => {
            setChartSelectedDate(d);
            setLastAction(`Chọn cùng thứ ${d}`);
          }}
          selectedWeekKey={weekKey}
          onSelectWeekKey={setWeekKey}
          selectedMonthKey={monthKey}
          onSelectMonthKey={setMonthKey}
        />
        <LedgerComparisonPortlet
          period="week"
          ledger={ledgerWeek}
          daySlide={0}
          onDaySlideChange={() => {}}
          selectedRecentDate={recentDate}
          onSelectRecentDate={() => {}}
          selectedSameDayDate={chartSelectedDate}
          onSelectSameDayDate={() => {}}
          selectedWeekKey={weekKey}
          onSelectWeekKey={(k) => {
            setWeekKey(k);
            setLastAction(`Chọn tuần ${k}`);
          }}
          selectedMonthKey={monthKey}
          onSelectMonthKey={() => {}}
        />
        <LedgerComparisonPortlet
          period="month"
          ledger={ledgerMonth}
          daySlide={0}
          onDaySlideChange={() => {}}
          selectedRecentDate={recentDate}
          onSelectRecentDate={() => {}}
          selectedSameDayDate={chartSelectedDate}
          onSelectSameDayDate={() => {}}
          selectedWeekKey={weekKey}
          onSelectWeekKey={() => {}}
          selectedMonthKey={monthKey}
          onSelectMonthKey={(k) => {
            setMonthKey(k);
            setLastAction(`Chọn tháng ${k}`);
          }}
        />
        <div className="bg-surface rounded-lg p-4 border border-border">
          <LedgerBarChart
            title="So sánh 4 tuần gần đây (rỗng)"
            badgeLabel="0 tuần"
            subtitle="Trạng thái rỗng"
            bars={[]}
            visibleColumns={4}
            selectedKey={null}
            onSelectKey={() => {}}
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">10. Khối tóm tắt doanh thu v2</span>
        <RevenueSummary
          label={ledgerToday.label}
          amount={ledgerToday.totals.paymentValue}
          isMasked={isMasked}
          onToggleMask={() => setIsMasked(!isMasked)}
          onViewWeeklyReport={() => setLastAction('Xem báo cáo tuần trước')}
        />
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">11. Tab thang Mở rộng (legacy)</span>
        <div className="border border-border rounded-xl bg-surface pb-6">
          <ExpandNotch isExpanded={isExpanded} onToggle={() => setIsExpanded(!isExpanded)} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">11. Khung hỏi AI</span>
        <div className="border border-border rounded-xl bg-bg p-2">
          <AskAiBox period={period} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">12. Lịch thu chi (Tuần &amp; Tháng)</span>
        <div className="flex flex-col gap-3">
          <div className="border border-border rounded-xl bg-surface p-2">
            <LedgerCalendar
              period="week"
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              referenceDate={ledgerMonth.snapshot.referenceLocalDate}
              todayStr={ledgerMonth.snapshot.referenceLocalDate}
            />
          </div>
          <div className="border border-border rounded-xl bg-surface p-2">
            <LedgerCalendar
              period="month"
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              referenceDate={ledgerMonth.snapshot.referenceLocalDate}
              todayStr={ledgerMonth.snapshot.referenceLocalDate}
              isMonthCollapsed={isMonthCollapsed}
              onToggleMonthCollapse={() => setIsMonthCollapsed(!isMonthCollapsed)}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">13. Tìm kiếm &amp; Trạng thái rỗng</span>
        <div className="border border-border rounded-2xl bg-surface p-4">
          <TransactionSearch />
          <LedgerEmptyState />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-caption font-semibold text-text">14. Nút FAB Ghi chép GD</span>
        <div className="p-4 flex justify-end bg-surface border border-border rounded-xl">
          <RecordTransactionFab onClick={() => {}} />
        </div>
      </div>
    </div>
  );
}

export default SoThuChiGallery;
