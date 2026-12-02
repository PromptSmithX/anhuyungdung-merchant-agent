import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Toast, ToastProvider, ToastTitle, ToastViewport } from '@/ui';
import { MoniMascot } from '@/ui/icons';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  MOCK_MERCHANT,
  MOCK_OVERVIEW_ASSETS,
  MOCK_BANK_WITHDRAW,
  RevenueTodayCard,
  MoniInsightCard,
  MoniFloatingButton,
  MoniOnboardingSheet,
  readOnboardingSeen,
  markOnboardingSeen,
  BankWithdrawCard,
  RecentActivityCard,
  PartnerServiceRow,
  LinkSpeakerBanner,
  GrowthCarousel,
  BusinessReserveSection,
  SpeakerReferralBanner,
  BusinessNewsFeed,
  useOverview,
  chatHref,
} from '@/features/partner';

const COMING_SOON_TOAST_DURATION_MS = 2500;

export function PartnerOverviewScreen() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const [toastState, setToastState] = useState<{
    key: number;
    message: string | null;
    open: boolean;
  }>({ key: 0, message: null, open: false });

  const [onboardingOpen, setOnboardingOpen] = useState<boolean>(() => !readOnboardingSeen());
  const [highlightMoni, setHighlightMoni] = useState(false);

  const { overview, snapshot, envelope, isLoading, isError, error, refetch } = useOverview();

  const comingSoon = useCallback((feature: string) => {
    setToastState((prev) => ({
      key: prev.key + 1,
      message: `${feature} — Sắp ra mắt`,
      open: true,
    }));
  }, []);

  useEffect(() => {
    if (!toastState.open) return;
    const timer = window.setTimeout(() => {
      setToastState((prev) => ({ ...prev, open: false }));
    }, COMING_SOON_TOAST_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [toastState.open, toastState.key]);

  useEffect(() => {
    if (onboardingOpen) {
      markOnboardingSeen();
    }
  }, [onboardingOpen]);

  useEffect(() => {
    if (!highlightMoni) return;
    const timer = window.setTimeout(() => setHighlightMoni(false), 3200);
    return () => window.clearTimeout(timer);
  }, [highlightMoni]);

  const handleCloseOnboarding = useCallback((completedViaCta: boolean) => {
    setOnboardingOpen(false);
    markOnboardingSeen();
    if (completedViaCta) {
      setHighlightMoni(true);
    }
  }, []);

  const handleReplayOnboarding = useCallback(() => {
    setHighlightMoni(false);
    setOnboardingOpen(true);
  }, []);

  const errorMessage = isError
    ? error instanceof Error
      ? error.message
      : 'Không thể tải dữ liệu lúc này'
    : envelope && envelope.status === 'error' && !overview
      ? envelope.limitations[0] ?? 'Không thể tải dữ liệu lúc này'
      : null;

  const artifactVersion = snapshot?.artifactVersion ?? 'snap-2026-11-30-v1';

  const toastHost = (
    <ToastProvider swipeDirection="up">
      {toastState.message && (
        <Toast
          key={toastState.key}
          variant="dark"
          open={toastState.open}
          onOpenChange={(open) => setToastState((prev) => ({ ...prev, open }))}
          duration={COMING_SOON_TOAST_DURATION_MS}
        >
          <ToastTitle>{toastState.message}</ToastTitle>
        </Toast>
      )}
      <ToastViewport />
    </ToastProvider>
  );

  return (
    <PartnerLayout
      activePath="/doi-tac/tong-quan"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
      overlay={
        <MoniFloatingButton
          to={chatHref({ source: 'overview', artifactVersion }, undefined, 'golden_hour')}
          onNavigate={navigate}
        />
      }
    >
      {/* Tiêu đề ẩn hỗ trợ trợ năng và tương thích kiểm thử */}
      <h1 className="sr-only">Tổng quan đối tác</h1>

      <PartnerHeader
        mode="merchant"
        gradient="overview"
        merchant={{ name: MOCK_MERCHANT.name, role: MOCK_MERCHANT.role }}
        scrollContainerRef={scrollRef}
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
        onSupport={() =>
          navigate(chatHref({ source: 'overview', artifactVersion }, undefined, 'golden_hour'))
        }
        extraActions={
          <button
            type="button"
            onClick={handleReplayOnboarding}
            aria-label="Xem lại giới thiệu Moni AI"
            className="h-7 w-7 rounded-full bg-surface/80 border border-border/50 text-brand flex items-center justify-center cursor-pointer hover:bg-brand-soft transition-colors"
          >
            <MoniMascot size={22} expression="happy" aria-hidden />
          </button>
        }
        className="sticky top-0 z-20"
      />

      <div className="w-full px-4 pt-1 pb-20 flex flex-col gap-2.5 select-none">
        {/* 1. Thẻ Doanh thu hôm nay + Tổng tài sản / Khoản cần trả */}
        <RevenueTodayCard
          amount={overview?.today.totals.paymentValue}
          transactionCount={overview?.today.totals.transactionCount}
          totalAssets={MOCK_OVERVIEW_ASSETS.totalAssets}
          payables={MOCK_OVERVIEW_ASSETS.payables}
          snapshotLabel={snapshot?.label}
          loading={isLoading}
          error={errorMessage}
          onRetry={() => void refetch()}
          onCardClick={() => navigate('/doi-tac/so-thu-chi')}
          onTotalAssetsClick={() => comingSoon('Tổng tài sản')}
          onPayablesClick={() => comingSoon('Khoản cần trả')}
          onNotificationClick={() => comingSoon('Thông báo')}
          onPayLaterClick={() => comingSoon('Chấp nhận Ví Trả Sau')}
        />

        {/* 2. Thẻ Moni AI nhận xét tổng quan */}
        <MoniInsightCard
          insight={overview?.insight ?? null}
          loading={isLoading}
          error={errorMessage}
          variant="overview"
          highlighted={highlightMoni}
          onCta={(ins) =>
            navigate(chatHref(ins.entryContext, ins.suggestedQuestion, 'golden_hour'))
          }
        />

        {/* 3. Rút tiền về ngân hàng */}
        <BankWithdrawCard
          momoWalletAmount={MOCK_BANK_WITHDRAW.momoWalletAmount}
          pocketAmount={MOCK_BANK_WITHDRAW.pocketAmount}
          freeLimitRemaining={MOCK_BANK_WITHDRAW.freeLimitRemaining}
          onHeaderClick={() => navigate('/doi-tac/rut-tien')}
          onWithdrawMomo={() => navigate('/doi-tac/rut-tien?source=vi-momo')}
          onWithdrawPocket={() => navigate('/doi-tac/rut-tien?source=tui-than-tai')}
        />

        {/* 4. Hoạt động gần đây (3 mục đầu, "Xem thêm" mở toàn bộ) */}
        <RecentActivityCard
          items={overview?.recentPayments.items}
          supported={overview?.recentPayments.supported ?? true}
          referenceDate={snapshot?.referenceLocalDate}
          loading={isLoading}
          error={errorMessage}
          onRetry={() => void refetch()}
          seeAllTo="/doi-tac/so-thu-chi"
        />

        {/* 5. Hàng dịch vụ */}
        <PartnerServiceRow
          onSelectService={(s) => comingSoon(s.title)}
          onSeeAll={() => comingSoon('Xem tất cả')}
        />

        {/* 6. Banner liên kết Loa với tài khoản kinh doanh */}
        <LinkSpeakerBanner onLink={() => comingSoon('Liên kết Loa với tài khoản kinh doanh')} />

        {/* 7. Tăng trưởng cùng MoMo (gồm Trợ thủ tài chính dữ liệu thật) */}
        <GrowthCarousel
          monthLabel={overview?.month.label}
          monthRevenue={overview?.month.totals.paymentValue}
          previousMonthGrowthRate={overview?.month.previousMonthGrowthRate}
          bars={overview?.month.bars}
          loading={isLoading}
          error={errorMessage}
          onHeaderClick={() => navigate('/doi-tac/tai-chinh')}
          onFeaturedClick={() => navigate('/doi-tac/tai-chinh')}
          onAnalyzeFinance={() =>
            navigate(
              chatHref(
                { source: 'growth', artifactVersion },
                'Phân tích doanh thu các tháng gần đây giúp chị nhé!',
                'golden_hour'
              )
            )
          }
          onAddRevenue={() => navigate('/doi-tac/tai-chinh')}
        />

        {/* 8. Khoản dự phòng kinh doanh */}
        <BusinessReserveSection
          onHeaderClick={() => navigate('/doi-tac/tai-chinh')}
          onSelectItem={() => navigate('/doi-tac/tai-chinh')}
        />

        {/* 9. Banner giới thiệu Loa nhận tiền mặt từ 150k */}
        <SpeakerReferralBanner onReferClick={() => comingSoon('Giới thiệu Loa MoMo')} />

        {/* 10. Tin mới Nhà kinh doanh */}
        <BusinessNewsFeed
          onSeeMore={() => navigate('/doi-tac/cong-dong')}
          onPostClick={() => navigate('/doi-tac/cong-dong')}
        />

        {/* Nhãn dữ liệu mô phỏng */}
        <div className="w-full flex justify-center py-2">
          <SimulatedDataBadge label={snapshot?.label ?? 'Dữ liệu mô phỏng'} />
        </div>
      </div>

      {/* Onboarding 3-slide Moni AI */}
      <MoniOnboardingSheet
        open={onboardingOpen}
        goldenHour={overview?.goldenHour ?? null}
        customers={overview?.customers ?? null}
        onClose={handleCloseOnboarding}
      />
    </PartnerLayout>
  );
}

export default PartnerOverviewScreen;
