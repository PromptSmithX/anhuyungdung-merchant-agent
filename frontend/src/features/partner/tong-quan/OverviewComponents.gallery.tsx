import { useState } from 'react';
import type { CustomerAttention, GoldenHour } from '@/contracts';
import overviewFixture from '@/data/mock/fixtures/merchant-api/overview.json';
import { MOCK_BANK_WITHDRAW, MOCK_OVERVIEW_ASSETS } from './data';
import { RevenueTodayCard } from './RevenueTodayCard';
import { BankWithdrawCard } from './BankWithdrawCard';
import { RecentActivityCard } from './RecentActivityCard';
import { PartnerServiceRow } from './PartnerServiceRow';
import { LinkSpeakerBanner } from './LinkSpeakerBanner';
import { FinanceAssistantCard } from './FinanceAssistantCard';
import { GrowthCarousel } from './GrowthCarousel';
import { BusinessReserveSection } from './BusinessReserveSection';
import { SpeakerReferralBanner } from './SpeakerReferralBanner';
import { BusinessNewsFeed } from './BusinessNewsFeed';
import { MoniOnboardingSheet } from './MoniOnboardingSheet';
import { HomeMoniBriefCard } from './HomeMoniBriefCard';

export function OverviewComponentsGallery() {
  const [lastAction, setLastAction] = useState<string>('Chưa có hành động');
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const data = overviewFixture.data;

  return (
    <div className="w-full max-w-mobile mx-auto p-4 flex flex-col gap-5 bg-bg">
      <div className="p-3 bg-surface rounded-xl border border-border text-caption">
        <span className="font-bold text-text">Hành động gần nhất: </span>
        <span className="text-brand font-medium">{lastAction}</span>
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          1. Thẻ Doanh thu (Fixture 30/11)
        </h4>
        <RevenueTodayCard
          amount={data.today.totals.paymentValue}
          transactionCount={data.today.totals.transactionCount}
          totalAssets={MOCK_OVERVIEW_ASSETS.totalAssets}
          payables={MOCK_OVERVIEW_ASSETS.payables}
          snapshotLabel={data.snapshot.label}
          onTotalAssetsClick={() => setLastAction('Xem Tổng tài sản')}
          onPayablesClick={() => setLastAction('Xem Khoản cần trả')}
          onNotificationClick={() => setLastAction('Xem thông báo')}
          onPayLaterClick={() => setLastAction('Chi tiết Ví Trả Sau')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          1b. Thẻ Doanh thu (Loading & Error)
        </h4>
        <div className="flex flex-col gap-3">
          <RevenueTodayCard loading />
          <RevenueTodayCard
            error="Không kết nối được máy chủ"
            onRetry={() => setLastAction('Thử lại doanh thu')}
          />
        </div>
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          2. Rút tiền về ngân hàng (Static mock)
        </h4>
        <BankWithdrawCard
          momoWalletAmount={MOCK_BANK_WITHDRAW.momoWalletAmount}
          pocketAmount={MOCK_BANK_WITHDRAW.pocketAmount}
          freeLimitRemaining={MOCK_BANK_WITHDRAW.freeLimitRemaining}
          onWithdrawMomo={() => setLastAction('Rút tiền từ Ví MoMo')}
          onWithdrawPocket={() => setLastAction('Rút tiền từ Túi Thần Tài')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          3. Hoạt động gần đây (Items / Unsupported / Empty / Loading)
        </h4>
        <div className="flex flex-col gap-3">
          <RecentActivityCard
            items={data.recentPayments.items}
            supported={data.recentPayments.supported}
            referenceDate={data.snapshot.referenceLocalDate}
            onSeeAll={() => setLastAction('Xem tất cả hoạt động')}
          />
          <RecentActivityCard supported={false} />
          <RecentActivityCard items={[]} />
          <RecentActivityCard loading />
        </div>
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          4. Hàng dịch vụ (Stitch 4 cột)
        </h4>
        <PartnerServiceRow
          onSelectService={(s) => setLastAction(`Chọn dịch vụ: ${s.id}`)}
          onSeeAll={() => setLastAction('Xem tất cả dịch vụ')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          5. Banner liên kết loa
        </h4>
        <LinkSpeakerBanner onLink={() => setLastAction('Bấm liên kết loa')} />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          6. Tăng trưởng cùng MoMo
        </h4>
        <GrowthCarousel
          monthLabel={data.month.label}
          monthRevenue={data.month.totals.paymentValue}
          previousMonthGrowthRate={data.month.previousMonthGrowthRate}
          bars={data.month.bars}
          onHeaderClick={() => setLastAction('Tăng trưởng cùng MoMo')}
          onFeaturedClick={() => setLastAction('Trải nghiệm ngay')}
          onAnalyzeFinance={() => setLastAction('Hỏi Moni phân tích')}
          onAddRevenue={() => setLastAction('Thêm doanh thu')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          7. Trợ thủ tài chính (Fixture tháng 11)
        </h4>
        <FinanceAssistantCard
          monthLabel={data.month.label}
          monthRevenue={data.month.totals.paymentValue}
          previousMonthGrowthRate={data.month.previousMonthGrowthRate}
          bars={data.month.bars}
          onAnalyze={() => setLastAction('Hỏi Moni phân tích')}
          onAddRevenue={() => setLastAction('Thêm doanh thu')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          8. Khoản dự phòng kinh doanh
        </h4>
        <BusinessReserveSection
          onHeaderClick={() => setLastAction('Khoản dự phòng kinh doanh')}
          onSelectItem={(item) => setLastAction(`Xem chi tiết: ${item.title}`)}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          9. Banner giới thiệu Loa
        </h4>
        <SpeakerReferralBanner onReferClick={() => setLastAction('Giới thiệu ngay')} />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          10. Tin mới Nhà kinh doanh
        </h4>
        <BusinessNewsFeed
          onSeeMore={() => setLastAction('Xem thêm tin')}
          onPostClick={(p) => setLastAction(`Xem bài: ${p.id}`)}
        />
      </div>
      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          11. Moni AI Onboarding Sheet
        </h4>
        <button
          type="button"
          onClick={() => setOnboardingOpen(true)}
          className="px-4 py-2 rounded-full bg-brand text-brand-fg text-caption font-semibold cursor-pointer"
        >
          Mở giới thiệu Moni AI
        </button>
        {onboardingOpen && (
          <div className="relative h-mobile-screen mt-3 border border-border rounded-lg overflow-hidden bg-bg">
            <MoniOnboardingSheet
              open={onboardingOpen}
              portal={false}
              goldenHour={data.goldenHour as GoldenHour}
              customers={data.customers as CustomerAttention}
              onClose={(completed) => {
                setOnboardingOpen(false);
                setLastAction(completed ? 'Hoàn thành onboarding Moni AI' : 'Đóng onboarding Moni AI');
              }}
            />
          </div>
        )}
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          Trang chủ ví: Khối Trợ lý AI · Moni (dữ liệu overview)
        </h4>
        <HomeMoniBriefCard onNavigate={(target) => setLastAction(`Điều hướng: ${target}`)} />
      </div>
    </div>
  );
}

export default OverviewComponentsGallery;
