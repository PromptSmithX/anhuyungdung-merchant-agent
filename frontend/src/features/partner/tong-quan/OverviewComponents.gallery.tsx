import { useState } from 'react';
import { RevenueTodayCard } from './RevenueTodayCard';
import { RecentActivityCard } from './RecentActivityCard';
import { PartnerServiceRow } from './PartnerServiceRow';
import { LinkSpeakerBanner } from './LinkSpeakerBanner';
import { FinanceAssistantCard } from './FinanceAssistantCard';
import { GrowthCarousel } from './GrowthCarousel';
import { SpeakerReferralBanner } from './SpeakerReferralBanner';
import { BusinessNewsFeed } from './BusinessNewsFeed';

export function OverviewComponentsGallery() {
  const [lastAction, setLastAction] = useState<string>('Chưa có hành động');

  return (
    <div className="w-full max-w-mobile mx-auto p-4 flex flex-col gap-5 bg-bg">
      <div className="p-3 bg-surface rounded-xl border border-border text-caption">
        <span className="font-bold text-text">Hành động gần nhất: </span>
        <span className="text-brand font-medium">{lastAction}</span>
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">1. Thẻ Doanh thu</h4>
        <RevenueTodayCard
          onExploreProfit={() => setLastAction('Khám phá sinh lời')}
          onNotificationClick={() => setLastAction('Xem thông báo')}
          onPayLaterClick={() => setLastAction('Chi tiết Ví Trả Sau')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">2. Hàng dịch vụ</h4>
        <PartnerServiceRow
          onSelectService={(s) => setLastAction(`Chọn dịch vụ: ${s.id}`)}
          onSeeAll={() => setLastAction('Xem tất cả dịch vụ')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">3. Banner liên kết loa</h4>
        <LinkSpeakerBanner onLink={() => setLastAction('Bấm liên kết loa')} />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">4. Hoạt động gần đây</h4>
        <RecentActivityCard />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">5. Tăng trưởng cùng MoMo</h4>
        <GrowthCarousel
          onFeaturedClick={() => setLastAction('Khám phá nổi bật')}
          onLoanClick={() => setLastAction('Đăng ký vay')}
          onAnalyzeFinance={() => setLastAction('Xem phân tích')}
          onAddRevenue={() => setLastAction('Thêm doanh thu')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">6. Trợ thủ tài chính (Card đơn)</h4>
        <FinanceAssistantCard
          onAnalyze={() => setLastAction('Xem phân tích')}
          onAddRevenue={() => setLastAction('Thêm doanh thu')}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">7. Banner giới thiệu Loa</h4>
        <SpeakerReferralBanner onReferClick={() => setLastAction('Giới thiệu ngay')} />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">8. Tin mới Nhà kinh doanh</h4>
        <BusinessNewsFeed
          onSeeMore={() => setLastAction('Xem thêm tin')}
          onPostClick={(p) => setLastAction(`Xem bài: ${p.id}`)}
        />
      </div>
    </div>
  );
}

export default OverviewComponentsGallery;
