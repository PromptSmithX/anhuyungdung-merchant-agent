import { useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/ui';
import { MoniMascot } from '@/ui/icons';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  DEFAULT_REFERENCE_DATE,
  addLocalDays,
  formatDdMm,
  PeriodChips,
  RevenueSummary,
  LedgerComparisonPortlet,
  MoniInsightCard,
  MoniFloatingButton,
  WeekdayHourHeatmap,
  CustomerAttentionCard,
  OffMomoRecordRow,
  CustomRangeSheet,
  useLedger,
  useLedgerInsight,
  chatHref,
  type LedgerPeriod,
  type HeatmapCell,
  type CustomRangeSelection,
  type LedgerInsightQuery,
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
  const [daySlide, setDaySlide] = useState<0 | 1>(0);
  const [selectedRecentDate, setSelectedRecentDate] = useState<string | null>(null);
  const [selectedSameDayDate, setSelectedSameDayDate] = useState<string | null>(null);
  const [hasChosenDayBar, setHasChosenDayBar] = useState<{
    recent: boolean;
    sameday: boolean;
  }>({ recent: false, sameday: false });
  const [selectedWeekKey, setSelectedWeekKey] = useState<string | null>(null);
  const [selectedMonthKey, setSelectedMonthKey] = useState<string | null>(null);
  const [selectedHeatmapCell, setSelectedHeatmapCell] = useState<HeatmapCell | null>(null);
  const [isRangeSheetOpen, setIsRangeSheetOpen] = useState(false);
  const [isMasked, setIsMasked] = useState(false);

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

  const referenceDate = snapshot?.referenceLocalDate ?? DEFAULT_REFERENCE_DATE;
  const artifactVersion = snapshot?.artifactVersion ?? 'snap-2026-11-30-v1';

  // Chỉ sử dụng các trường v2 khi dữ liệu ledger đã khớp kỳ đang chọn
  const matchedLedger = ledger && ledger.period === period ? ledger : null;

  const recentDays = matchedLedger?.recentDays ?? [];
  const defaultRecentDate =
    recentDays.length > 0
      ? recentDays[recentDays.length - 1].date
      : matchedLedger?.selectedDate ?? referenceDate;
  const activeRecentDate = selectedRecentDate ?? defaultRecentDate;

  const sameWeekdayPoints = matchedLedger?.sameWeekday?.points ?? [];
  const defaultSameDayDate =
    sameWeekdayPoints.length > 0
      ? sameWeekdayPoints[sameWeekdayPoints.length - 1].date
      : matchedLedger?.selectedDate ?? referenceDate;
  const activeSameDayDate = selectedSameDayDate ?? defaultSameDayDate;

  const weeks = matchedLedger?.weeks ?? [];
  const defaultWeekKey =
    matchedLedger?.selectedBucketKey ??
    (weeks.length > 0 ? weeks[weeks.length - 1].key : null);
  const activeWeekKey = selectedWeekKey ?? defaultWeekKey;

  const months = matchedLedger?.months ?? [];
  const defaultMonthKey =
    matchedLedger?.selectedBucketKey ??
    (months.length > 0 ? months[months.length - 1].key : null);
  const activeMonthKey = selectedMonthKey ?? defaultMonthKey;

  let activeInsightQuery: LedgerInsightQuery | null = null;
  if (matchedLedger) {
    if (period === 'today') {
      activeInsightQuery =
        daySlide === 0
          ? { kind: 'recent_day', targetDate: activeRecentDate }
          : { kind: 'same_weekday', targetDate: activeSameDayDate };
    } else if (period === 'week' && activeWeekKey) {
      activeInsightQuery = { kind: 'week', startDate: activeWeekKey };
    } else if (period === 'month' && activeMonthKey) {
      activeInsightQuery = { kind: 'month', month: activeMonthKey };
    } else if (period === 'custom' && selectedSameDayDate) {
      activeInsightQuery = { kind: 'same_weekday', targetDate: selectedSameDayDate };
    }
  }

  const insightQuery = useLedgerInsight(activeInsightQuery);

  const ledgerErrorMessage = isLedgerError
    ? ledgerError instanceof Error
      ? ledgerError.message
      : 'Không thể tải dữ liệu sổ thu chi'
    : ledgerEnvelope && ledgerEnvelope.status === 'error' && !ledger
      ? ledgerEnvelope.limitations[0] ?? 'Không thể tải dữ liệu sổ thu chi'
      : null;

  const insightErrorMessage =
    !ledgerErrorMessage && activeInsightQuery
      ? insightQuery.isError
        ? insightQuery.error instanceof Error
          ? insightQuery.error.message
          : 'Không thể tải nhận xét từ Moni'
        : insightQuery.envelope && insightQuery.envelope.status === 'error'
          ? insightQuery.envelope.limitations[0] ?? 'Không thể tải nhận xét từ Moni'
          : null
      : null;

  // Placeholder content may belong to another period or bar. Only settled data
  // for the active query can drive the revenue summary.
  const insightData =
    activeInsightQuery &&
    !insightQuery.isPlaceholderData &&
    insightQuery.insightData?.kind === activeInsightQuery.kind
      ? insightQuery.insightData
      : null;

  // Đồng bộ tiêu đề & tổng doanh thu theo lựa chọn hiện tại
  let revenueLabel = ledger?.label ?? '';
  let revenueAmount = ledger?.totals.paymentValue ?? 0;

  if (period === 'today') {
    const activeChosen = daySlide === 0 ? hasChosenDayBar.recent : hasChosenDayBar.sameday;
    const expectedKind = daySlide === 0 ? 'recent_day' : 'same_weekday';
    if (
      activeChosen &&
      !insightErrorMessage &&
      insightData &&
      insightData.kind === expectedKind &&
      insightData.totals
    ) {
      revenueLabel = insightData.label;
      revenueAmount = insightData.totals.paymentValue;
    } else if (matchedLedger) {
      revenueLabel = matchedLedger.label;
      revenueAmount = matchedLedger.totals.paymentValue;
    }
  } else if (period === 'week') {
    const selectedBar = weeks.find((w) => w.key === activeWeekKey) ?? null;
    if (!insightErrorMessage && insightData && insightData.kind === 'week' && insightData.totals) {
      revenueLabel = insightData.label;
      revenueAmount = insightData.totals.paymentValue;
    } else if (selectedBar) {
      revenueLabel = `Doanh thu tuần ${selectedBar.rangeLabel}`;
      revenueAmount = selectedBar.paymentValue;
    }
  } else if (period === 'month') {
    const selectedBar = months.find((m) => m.key === activeMonthKey) ?? null;
    if (
      !insightErrorMessage &&
      insightData &&
      insightData.kind === 'month' &&
      insightData.totals
    ) {
      revenueLabel = insightData.label;
      revenueAmount = insightData.totals.paymentValue;
    } else if (selectedBar) {
      revenueLabel = `Doanh thu ${selectedBar.monthLabel}`;
      revenueAmount = selectedBar.paymentValue;
    }
  }

  const isInsightFetching =
    !ledgerErrorMessage &&
    (isLedgerFetching ||
      (Boolean(activeInsightQuery) && insightQuery.isFetching));

  const activeInsight =
    period === 'custom' && !selectedSameDayDate
      ? (matchedLedger?.insight ?? null)
      : (insightData?.insight ??
        (isInsightFetching ? insightQuery.insightData?.insight : null) ??
        null);

  const isInsightInitialLoading =
    isLedgerLoading ||
    (isInsightFetching && !activeInsight);

  const customLabel =
    period === 'custom' && customRange
      ? `${formatDdMm(customRange.startDate)} – ${formatDdMm(
          addLocalDays(customRange.endDateExclusive, -1)
        )}`
      : undefined;

  const resetSelections = () => {
    setDaySlide(0);
    setSelectedRecentDate(null);
    setSelectedSameDayDate(null);
    setHasChosenDayBar({ recent: false, sameday: false });
    setSelectedWeekKey(null);
    setSelectedMonthKey(null);
    setSelectedHeatmapCell(null);
  };

  const handleSelectPeriod = (newPeriod: LedgerPeriod) => {
    if (newPeriod === 'custom') {
      setIsRangeSheetOpen(true);
      return;
    }
    setPeriod(newPeriod);
    resetSelections();
  };

  const handleApplyCustomRange = (range: CustomRangeSelection) => {
    setCustomRange(range);
    setPeriod('custom');
    resetSelections();
    setIsRangeSheetOpen(false);
  };

  const handleViewWeeklyReport = () => {
    navigate(
      chatHref(
        { source: 'weekly_report', artifactVersion },
        'Tổng hợp tình hình kinh doanh tuần trước giúp chị nhé!',
        'weekly_report'
      )
    );
  };

  const handleAskHeatmap = () => {
    const heatmapWindow = ledger?.heatmap?.window ?? ledger?.window;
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
          artifactVersion,
        },
        'Biểu đồ này cho chị biết điều gì về các khung giờ kinh doanh?',
        'heatmap'
      )
    );
  };

  const handleAskCustomers = () => {
    navigate(
      chatHref(
        { source: 'customers', artifactVersion },
        'Cho chị biết thêm về nhóm khách quen lâu chưa quay lại nhé!',
        'customers'
      )
    );
  };

  const comparisonFooter = ledgerErrorMessage ? null : insightErrorMessage ? (
    <div
      role="alert"
      data-testid="moni-insight-error"
      className="w-full bg-surface rounded-2xl p-3.5 shadow-card border border-danger/30 flex items-center gap-3"
    >
      <div className="w-10 h-10 flex items-center justify-center shrink-0 opacity-75">
        <MoniMascot size={40} expression="curious" aria-hidden />
      </div>
      <p className="text-caption text-danger leading-snug flex-1">{insightErrorMessage}</p>
      <Button
        type="button"
        size="sm"
        variant="outline-brand"
        onClick={() => void insightQuery.refetch()}
        className="shrink-0"
      >
        Thử lại
      </Button>
    </div>
  ) : (
    <MoniInsightCard
      variant="overview"
      insight={activeInsight}
      loading={isInsightInitialLoading}
      fetching={isInsightFetching}
      onCta={(ins) =>
        navigate(chatHref(ins.entryContext, ins.suggestedQuestion, 'simulation'))
      }
    />
  );

  return (
    <PartnerLayout
      activePath="/doi-tac/so-thu-chi"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
      overlay={
        <MoniFloatingButton
          to={chatHref({ source: 'ledger', artifactVersion }, undefined, 'simulation')}
          onNavigate={navigate}
        />
      }
      header={
        <PartnerHeader
          mode="title"
          title="Sổ thu chi"
          gradient="blue"
          scrollContainerRef={scrollRef}
          onBack={() => navigate('/')}
          onHome={() => navigate('/')}
          onSupport={() =>
            navigate(
              chatHref({ source: 'ledger', artifactVersion }, undefined, 'golden_hour')
            )
          }
        />
      }
    >
      <div className="flex-1 flex flex-col gap-3 px-4 pt-2.5 pb-24">
        {/* Bộ lọc thời gian */}
        <PeriodChips
          selectedPeriod={period}
          customLabel={customLabel}
          onSelectPeriod={handleSelectPeriod}
        />

        {/* Portlet Doanh thu */}
        <RevenueSummary
          label={revenueLabel}
          amount={revenueAmount}
          isMasked={isMasked}
          onToggleMask={() => setIsMasked((prev) => !prev)}
          onViewWeeklyReport={handleViewWeeklyReport}
          loading={isLedgerLoading}
          fetching={isInsightFetching}
          error={ledgerErrorMessage}
          onRetry={() => void refetchLedger()}
        />

        {/* Portlet so sánh + Moni AI insight */}
        <LedgerComparisonPortlet
          period={period}
          ledger={matchedLedger}
          daySlide={daySlide}
          onDaySlideChange={setDaySlide}
          selectedRecentDate={activeRecentDate}
          onSelectRecentDate={(date) => {
            setSelectedRecentDate(date);
            setHasChosenDayBar((prev) => ({ ...prev, recent: true }));
          }}
          selectedSameDayDate={activeSameDayDate}
          onSelectSameDayDate={(date) => {
            setSelectedSameDayDate(date);
            setHasChosenDayBar((prev) => ({ ...prev, sameday: true }));
          }}
          selectedWeekKey={activeWeekKey}
          onSelectWeekKey={(key) => setSelectedWeekKey(key)}
          selectedMonthKey={activeMonthKey}
          onSelectMonthKey={(key) => setSelectedMonthKey(key)}
          loading={isLedgerLoading}
          refetching={isLedgerFetching}
          error={ledgerErrorMessage}
          onRetry={() => void refetchLedger()}
          footer={comparisonFooter}
        />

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
