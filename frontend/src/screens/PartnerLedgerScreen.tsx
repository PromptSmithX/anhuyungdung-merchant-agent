import { useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/lib/format';
import { Skeleton, ErrorState } from '@/ui';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  DEFAULT_REFERENCE_DATE,
  getWeekRange,
  toDateString,
  addLocalDays,
  formatDdMm,
  PeriodChips,
  RevenueSummary,
  ReportBanner,
  ExpandNotch,
  SameWeekdayChart,
  MoniInsightCard,
  WeekdayHourHeatmap,
  CustomerAttentionCard,
  OffMomoRecordRow,
  CustomRangeSheet,
  AskAiBox,
  LedgerCalendar,
  TransactionSearch,
  LedgerEmptyState,
  useLedger,
  useLedgerInsight,
  chatHref,
  type LedgerPeriod,
  type AiSuggestionItem,
  type HeatmapCell,
  type CustomRangeSelection,
} from '@/features/partner';

export function PartnerLedgerScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, host: toastHost } = useFrameToast();

  const queryPeriod = searchParams.get('period');
  const initialPeriod: LedgerPeriod =
    queryPeriod === 'today' || queryPeriod === 'week' || queryPeriod === 'month'
      ? queryPeriod
      : 'today';

  const [period, setPeriod] = useState<LedgerPeriod>(initialPeriod);
  const [customRange, setCustomRange] = useState<CustomRangeSelection | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedHeatmapCell, setSelectedHeatmapCell] = useState<HeatmapCell | null>(null);
  const [isRangeSheetOpen, setIsRangeSheetOpen] = useState(false);
  const [isMasked, setIsMasked] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMonthCollapsed, setIsMonthCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const ledgerQueryParams =
    period === 'custom' && customRange
      ? {
          period: 'custom' as const,
          startDate: customRange.startDate,
          endDateExclusive: customRange.endDateExclusive,
        }
      : { period };

  const {
    snapshot,
    envelope: ledgerEnvelope,
    ledger,
    isLoading: isLedgerLoading,
    isFetching: isLedgerFetching,
    isError: isLedgerError,
    error: ledgerError,
    refetch: refetchLedger,
  } = useLedger(ledgerQueryParams);

  const insightQuery = useLedgerInsight(selectedDate);

  const referenceDate = snapshot?.referenceLocalDate ?? DEFAULT_REFERENCE_DATE;
  const artifactVersion = snapshot?.artifactVersion ?? 'snap-2026-11-30-v1';

  const ledgerErrorMessage = isLedgerError
    ? ledgerError instanceof Error
      ? ledgerError.message
      : 'Không thể tải dữ liệu sổ thu chi'
    : ledgerEnvelope && ledgerEnvelope.status === 'error' && !ledger
      ? ledgerEnvelope.limitations[0] ?? 'Không thể tải dữ liệu sổ thu chi'
      : null;

  const isUsingDateInsight = selectedDate !== null;
  const insightErrorMessage = isUsingDateInsight
    ? insightQuery.isError
      ? insightQuery.error instanceof Error
        ? insightQuery.error.message
        : 'Không thể tải phân tích cho ngày đã chọn'
      : insightQuery.envelope && insightQuery.envelope.status === 'error'
        ? insightQuery.envelope.limitations[0] ?? 'Không thể tải phân tích cho ngày đã chọn'
        : null
    : null;

  const activeSameWeekday = isUsingDateInsight
    ? insightQuery.insightData
      ? insightQuery.insightData.sameWeekday
      : insightQuery.isLoading
        ? (ledger?.sameWeekday ?? null)
        : null
    : (ledger?.sameWeekday ?? null);

  const activeInsight = isUsingDateInsight
    ? (insightQuery.insightData?.insight ?? null)
    : (ledger?.insight ?? null);

  const activeChartDate = selectedDate ?? ledger?.selectedDate ?? referenceDate;

  const customLabel =
    period === 'custom' && customRange
      ? `${formatDdMm(customRange.startDate)} – ${formatDdMm(
          addLocalDays(customRange.endDateExclusive, -1)
        )}`
      : undefined;

  const handleSelectPeriod = (newPeriod: LedgerPeriod) => {
    if (newPeriod === 'custom') {
      setIsRangeSheetOpen(true);
      return;
    }
    setPeriod(newPeriod);
    setSelectedDate(null);
    setSelectedHeatmapCell(null);
  };

  const handleApplyCustomRange = (range: CustomRangeSelection) => {
    setCustomRange(range);
    setPeriod('custom');
    setSelectedDate(null);
    setSelectedHeatmapCell(null);
    setIsRangeSheetOpen(false);
  };

  const handleSelectChartDate = (dateString: string) => {
    setSelectedDate(dateString);
  };

  const handleSelectCalendarDate = (dateString: string) => {
    setSelectedDate((prev) => (prev === dateString ? null : dateString));
  };

  const handleViewWeeklyReport = () => {
    const refWeekStart = toDateString(getWeekRange(referenceDate).start);
    const prevWeekStart = addLocalDays(refWeekStart, -7);
    const clampedStart =
      snapshot?.startLocalDate && prevWeekStart < snapshot.startLocalDate
        ? snapshot.startLocalDate
        : prevWeekStart;

    navigate(
      chatHref(
        {
          source: 'weekly_report',
          period: 'week',
          startDate: clampedStart,
          endDateExclusive: refWeekStart,
          artifactVersion,
        },
        'Tóm tắt kết quả kinh doanh tuần trước giúp mình'
      )
    );
  };

  const handleAskHeatmap = () => {
    const heatmapWindow = ledger?.heatmap?.window ?? ledger?.window;
    const weekdayLabel = selectedHeatmapCell
      ? ledger?.heatmap?.rows.find((r) => r.isoWeekday === selectedHeatmapCell.isoWeekday)?.label ??
        (selectedHeatmapCell.isoWeekday === 7 ? 'CN' : `T${selectedHeatmapCell.isoWeekday + 1}`)
      : null;
    const hourLabel = selectedHeatmapCell
      ? ledger?.heatmap?.columns.find((c) => c.hourStart === selectedHeatmapCell.hourStart)?.label ??
        `${String(selectedHeatmapCell.hourStart).padStart(2, '0')}h–${String(
          selectedHeatmapCell.hourEndExclusive
        ).padStart(2, '0')}h`
      : null;

    const question =
      selectedHeatmapCell && weekdayLabel && hourLabel
        ? `Khung ${weekdayLabel} ${hourLabel} của cửa hàng thế nào?`
        : 'Khung giờ nào của cửa hàng mạnh và yếu nhất trong kỳ này?';

    navigate(
      chatHref(
        {
          source: 'heatmap',
          period,
          ...(heatmapWindow
            ? {
                startDate: heatmapWindow.startLocalDate,
                endDateExclusive: heatmapWindow.endLocalDateExclusive,
              }
            : {}),
          ...(selectedHeatmapCell
            ? {
                isoWeekday: selectedHeatmapCell.isoWeekday,
                hourStart: selectedHeatmapCell.hourStart,
                hourEndExclusive: selectedHeatmapCell.hourEndExclusive,
              }
            : {}),
          artifactVersion,
        },
        question
      )
    );
  };

  const handleAskCustomers = () => {
    navigate(
      chatHref(
        { source: 'customers', artifactVersion },
        'Nhóm khách lâu chưa quay lại là những ai, nên làm gì?'
      )
    );
  };

  const handleAskAi = (question: string) => {
    navigate(chatHref({ source: 'ledger', period, artifactVersion }, question));
  };

  const handleAiSuggestion = (item: AiSuggestionItem) => {
    navigate(
      chatHref(
        { source: 'ledger', period, artifactVersion },
        `${item.line1} ${item.line2Bold}`
      )
    );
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
          onSupport={() =>
            navigate(chatHref({ source: 'ledger', period, artifactVersion }))
          }
        />
      }
    >
      {/* Khối nền trắng trên cùng: Chips khoảng thời gian + Khối Doanh thu + Banner Tuần trước + Notch Mở rộng */}
      <div className="w-full bg-surface pb-2 shadow-xs">
        <PeriodChips
          selectedPeriod={period}
          customLabel={customLabel}
          onSelectPeriod={handleSelectPeriod}
        />

        {isLedgerLoading ? (
          <div
            aria-busy="true"
            aria-label="Đang tải doanh thu"
            className="w-full bg-surface px-4 pt-2.5 pb-2 flex flex-col items-center justify-center gap-2"
          >
            <Skeleton width={160} height={18} className="motion-reduce:animate-none" />
            <Skeleton width={190} height={40} className="motion-reduce:animate-none" />
          </div>
        ) : ledgerErrorMessage ? (
          <div className="px-4 py-2">
            <ErrorState
              title="Không tải được doanh thu"
              message={ledgerErrorMessage}
              onRetry={() => void refetchLedger()}
              className="min-h-24 p-3"
            />
          </div>
        ) : (
          <>
            <RevenueSummary
              label={ledger?.label ?? ''}
              amount={ledger?.totals.paymentValue ?? 0}
              isMasked={isMasked}
              onToggleMask={() => setIsMasked((prev) => !prev)}
              className={cn(
                isLedgerFetching && 'opacity-75 transition-opacity motion-reduce:transition-none'
              )}
            />
            {isLedgerFetching && (
              <p
                aria-live="polite"
                className="text-micro text-text-muted text-center pb-1"
              >
                Đang cập nhật số liệu...
              </p>
            )}
          </>
        )}

        <ReportBanner
          period={period}
          label="Báo cáo tuần trước đã có"
          referenceDate={referenceDate}
          onViewReport={handleViewWeeklyReport}
        />

        <ExpandNotch
          isExpanded={isExpanded}
          onToggle={() => setIsExpanded((prev) => !prev)}
          breakdown={
            ledger
              ? {
                  income: ledger.totals.paymentValue,
                  expense: 0,
                  transactionCount: ledger.totals.transactionCount,
                }
              : undefined
          }
        />
      </div>

      {/* Thân trang trên nền xám bg */}
      <div className="flex-1 flex flex-col gap-3 px-4 pt-10 pb-24">
        {/* Biểu đồ so sánh cùng thứ + Thẻ Moni AI nhận xét trong cùng một section */}
        <section
          aria-label="Phân tích so sánh cùng thứ"
          className="bg-surface rounded-lg p-4 shadow-card border border-border/60 flex flex-col gap-3"
        >
          <SameWeekdayChart
            data={activeSameWeekday}
            selectedDate={activeChartDate}
            onSelectDate={handleSelectChartDate}
            loading={isLedgerLoading}
            refetching={
              isLedgerFetching || (isUsingDateInsight && insightQuery.isFetching)
            }
            error={ledgerErrorMessage ?? insightErrorMessage}
            onRetry={() => {
              if (ledgerErrorMessage) {
                void refetchLedger();
              } else {
                void insightQuery.refetch();
              }
            }}
            className="p-0 shadow-none border-0 bg-transparent rounded-none"
          />

          <MoniInsightCard
            variant="inline"
            insight={activeInsight}
            loading={isLedgerLoading || (isUsingDateInsight && insightQuery.isLoading)}
            error={ledgerErrorMessage ?? insightErrorMessage}
            onCta={(ins) =>
              navigate(chatHref(ins.entryContext, ins.suggestedQuestion))
            }
          />
        </section>

        {/* Bản đồ nhiệt Thứ × giờ */}
        <WeekdayHourHeatmap
          data={ledger?.heatmap ?? null}
          selectedCell={
            selectedHeatmapCell
              ? {
                  isoWeekday: selectedHeatmapCell.isoWeekday,
                  hourStart: selectedHeatmapCell.hourStart,
                }
              : null
          }
          onSelectCell={(cell) => setSelectedHeatmapCell(cell)}
          onAsk={handleAskHeatmap}
          loading={isLedgerLoading}
          error={ledgerErrorMessage}
          onRetry={() => void refetchLedger()}
        />

        {/* Khách hàng cần quan tâm (cố định 180 ngày) */}
        <CustomerAttentionCard
          data={ledger?.customers ?? null}
          onAsk={handleAskCustomers}
          loading={isLedgerLoading}
          error={ledgerErrorMessage}
          onRetry={() => void refetchLedger()}
        />

        {/* Ghi nhận khoản thu / chi ngoài MoMo */}
        <OffMomoRecordRow
          onClick={() => comingSoon('Ghi nhận khoản thu / chi ngoài MoMo')}
        />

        {/* Portlet gốc: Khung hỏi AI + Lịch thu chi (tuần/tháng) */}
        <div className="w-full bg-surface rounded-lg shadow-card border border-border/60 flex flex-col">
          <div className="p-2">
            <AskAiBox
              period={period}
              onAskAi={handleAskAi}
              onSelectSuggestion={handleAiSuggestion}
            />
          </div>

          {(period === 'week' || period === 'month') && (
            <LedgerCalendar
              period={period === 'month' ? 'month' : 'week'}
              selectedDate={selectedDate}
              onSelectDate={handleSelectCalendarDate}
              referenceDate={referenceDate}
              todayStr={referenceDate}
              isMonthCollapsed={isMonthCollapsed}
              onToggleMonthCollapse={() => setIsMonthCollapsed((prev) => !prev)}
            />
          )}
        </div>

        {/* Portlet gốc: Tìm kiếm giao dịch + trạng thái rỗng */}
        <div className="w-full bg-surface rounded-lg shadow-card border border-border/60 p-3.5 flex flex-col">
          <TransactionSearch
            value={searchQuery}
            onChange={setSearchQuery}
            onReconcileClick={() => comingSoon('Xem đối soát')}
          />
          <LedgerEmptyState
            title={
              (ledger?.totals.transactionCount ?? 0) > 0
                ? 'Chưa hỗ trợ xem danh sách giao dịch trong bản demo'
                : undefined
            }
            description={
              (ledger?.totals.transactionCount ?? 0) > 0
                ? `Tổng doanh thu và biểu đồ phía trên được tính từ ${formatNumber(
                    ledger!.totals.transactionCount
                  )} giao dịch.`
                : undefined
            }
          />
        </div>

        {/* Huy hiệu Dữ liệu mô phỏng */}
        <div className="py-2 flex justify-center">
          <SimulatedDataBadge label={snapshot?.label ?? 'Dữ liệu mô phỏng'} />
        </div>
      </div>

      {/* Sheet chọn khoảng ngày tùy chỉnh */}
      <CustomRangeSheet
        open={isRangeSheetOpen}
        minDate={snapshot?.startLocalDate ?? addLocalDays(referenceDate, -179)}
        maxDateInclusive={referenceDate}
        initialStartDate={customRange?.startDate ?? addLocalDays(referenceDate, -29)}
        initialEndDate={
          customRange
            ? addLocalDays(customRange.endDateExclusive, -1)
            : referenceDate
        }
        onApply={handleApplyCustomRange}
        onClose={() => setIsRangeSheetOpen(false)}
      />
    </PartnerLayout>
  );
}

export default PartnerLedgerScreen;
