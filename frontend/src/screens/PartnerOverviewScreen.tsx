import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  MOCK_MERCHANT,
  MOCK_OVERVIEW_ASSETS,
  MOCK_BANK_WITHDRAW,
  RevenueTodayCard,
  MoniInsightCard,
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

export function PartnerOverviewScreen() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, host: toastHost } = useFrameToast();

  const { overview, snapshot, envelope, isLoading, isError, error, refetch } = useOverview();

  const errorMessage = isError
    ? error instanceof Error
      ? error.message
      : 'Không thể tải dữ liệu lúc này'
    : envelope && envelope.status === 'error' && !overview
      ? envelope.limitations[0] ?? 'Không thể tải dữ liệu lúc này'
      : null;

  const artifactVersion = snapshot?.artifactVersion ?? 'snap-2026-11-30-v1';

  return (
    <PartnerLayout
      activePath="/doi-tac/tong-quan"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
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
          navigate(chatHref({ source: 'overview', artifactVersion }))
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
          onCta={(ins) =>
            navigate(chatHref(ins.entryContext, ins.suggestedQuestion))
          }
        />

        {/* 3. Rút tiền về ngân hàng (mock tĩnh ngoài phạm vi MA.01) */}
        <BankWithdrawCard
          momoWalletAmount={MOCK_BANK_WITHDRAW.momoWalletAmount}
          pocketAmount={MOCK_BANK_WITHDRAW.pocketAmount}
          freeLimitRemaining={MOCK_BANK_WITHDRAW.freeLimitRemaining}
          onWithdrawMomo={() => comingSoon('Rút tiền từ Ví MoMo')}
          onWithdrawPocket={() => comingSoon('Rút tiền từ Túi Thần Tài')}
        />

        {/* 4. Hoạt động gần đây */}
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
          onSeeAll={() => comingSoon('Tất cả dịch vụ')}
        />

        {/* 6. Banner liên kết Loa với tài khoản kinh doanh */}
        <LinkSpeakerBanner onLink={() => comingSoon('Liên kết Loa')} />

        {/* 7. Tăng trưởng cùng MoMo (gồm Trợ thủ tài chính dữ liệu thật) */}
        <GrowthCarousel
          monthLabel={overview?.month.label}
          monthRevenue={overview?.month.totals.paymentValue}
          previousMonthGrowthRate={overview?.month.previousMonthGrowthRate}
          bars={overview?.month.bars}
          loading={isLoading}
          error={errorMessage}
          onFeaturedClick={() => comingSoon('Tăng trưởng cùng MoMo')}
          onLoanClick={() => comingSoon('Vay nhanh')}
          onAnalyzeFinance={() =>
            navigate(
              chatHref(
                { source: 'growth', period: 'month', artifactVersion },
                'Doanh thu tháng này của cửa hàng thế nào?'
              )
            )
          }
          onAddRevenue={() => comingSoon('Thêm doanh thu')}
        />

        {/* 8. Khoản dự phòng kinh doanh (mock tĩnh) */}
        <BusinessReserveSection
          onHeaderClick={() => comingSoon('Khoản dự phòng kinh doanh')}
          onSelectItem={(item) => comingSoon(item.title)}
        />

        {/* 9. Banner giới thiệu Loa nhận tiền mặt từ 150k */}
        <SpeakerReferralBanner onReferClick={() => comingSoon('Giới thiệu Loa')} />

        {/* 10. Tin mới Nhà kinh doanh */}
        <BusinessNewsFeed
          onSeeMore={() => comingSoon('Tin mới Nhà kinh doanh')}
          onPostClick={(p) => comingSoon(p.posterTitle)}
        />

        {/* Nhãn dữ liệu mô phỏng */}
        <div className="w-full flex justify-center py-2">
          <SimulatedDataBadge label={snapshot?.label ?? 'Dữ liệu mô phỏng'} />
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerOverviewScreen;
