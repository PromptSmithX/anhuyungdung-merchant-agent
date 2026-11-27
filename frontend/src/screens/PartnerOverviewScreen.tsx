import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  MOCK_MERCHANT,
  RevenueTodayCard,
  RecentActivityCard,
  PartnerServiceRow,
  LinkSpeakerBanner,
  GrowthCarousel,
  SpeakerReferralBanner,
  BusinessNewsFeed,
} from '@/features/partner';

export function PartnerOverviewScreen() {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { comingSoon, host: toastHost } = useFrameToast();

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
        onSupport={() => comingSoon('Hỗ trợ')}
        className="sticky top-0 z-20"
      />

      <div className="w-full px-4 pt-1 pb-20 flex flex-col gap-3.5 select-none">
        {/* 1. Thẻ doanh thu hôm nay + Dòng tiền của bạn */}
        <RevenueTodayCard
          amount={0}
          transactionCount={0}
          cashflowIn={0}
          cashflowOut={0}
          balance={0}
          onExploreProfit={() => comingSoon('Sinh lời từ doanh thu')}
          onNotificationClick={() => comingSoon('Thông báo')}
          onPayLaterClick={() => comingSoon('Chấp nhận Ví Trả Sau')}
        />

        {/* 2. Hoạt động gần đây */}
        <RecentActivityCard />

        {/* 3. Hàng dịch vụ */}
        <PartnerServiceRow
          onSelectService={(s) => comingSoon(s.title.replace('\n', ' '))}
          onSeeAll={() => comingSoon('Tất cả dịch vụ')}
        />

        {/* 4. Banner liên kết Loa với tài khoản kinh doanh */}
        <LinkSpeakerBanner onLink={() => comingSoon('Liên kết Loa')} />

        {/* 5. Tăng trưởng cùng MoMo */}
        <GrowthCarousel
          onFeaturedClick={() => comingSoon('Tăng trưởng cùng MoMo')}
          onLoanClick={() => comingSoon('Vay nhanh')}
          onAnalyzeFinance={() => comingSoon('Xem phân tích')}
          onAddRevenue={() => comingSoon('Thêm doanh thu')}
        />

        {/* 6. Banner giới thiệu Loa nhận tiền mặt từ 150k */}
        <SpeakerReferralBanner onReferClick={() => comingSoon('Giới thiệu Loa')} />

        {/* 7. Tin mới Nhà kinh doanh */}
        <BusinessNewsFeed
          onSeeMore={() => comingSoon('Tin mới Nhà kinh doanh')}
          onPostClick={(p) => comingSoon(p.posterTitle)}
        />

        {/* Dữ liệu mô phỏng */}
        <div className="w-full flex justify-center py-2">
          <SimulatedDataBadge />
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerOverviewScreen;
