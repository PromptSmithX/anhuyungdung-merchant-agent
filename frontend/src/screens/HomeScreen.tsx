import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppHeader } from '@/patterns/AppHeader';
import { TabBar } from '@/patterns/TabBar';
import { MobileFrame } from '@/patterns/MobileFrame';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  TopActions,
  WalletStrip,
  QuickActionsGrid,
  RecommendedServices,
  PromoBanner,
  MovieCarousel,
  OnboardingChecklist,
  SecurityNotice,
  FeedbackBanner,
} from '@/features/momo-shell';
import { BriefCardContainer } from '@/features/brief';
import { Toast, ToastProvider, ToastViewport, ToastTitle } from '@/ui/Toast';

export function HomeScreen() {
  const navigate = useNavigate();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastOpen, setToOpen] = useState(false);

  const showToast = useCallback((msg: string = 'Tính năng minh hoạ') => {
    setToastMessage(msg);
    setToOpen(false);
    // Re-open on next tick
    setTimeout(() => setToOpen(true), 10);
  }, []);

  const handleActionClick = useCallback(
    (_id: string, label: string) => {
      showToast(`${label}: Tính năng minh hoạ`);
    },
    [showToast]
  );

  const handleNavAssistant = useCallback(() => {
    navigate('/assistant');
  }, [navigate]);

  return (
    <ToastProvider swipeDirection="up">
      <MobileFrame
        className="bg-header-home"
        contentClassName="p-0 overflow-x-hidden relative"
      >
        <div className="relative w-full min-h-full flex flex-col bg-bg text-text pb-24">
          {/* 1. Header Home (Xanh lime + vân sóng) */}
          <div className="w-full shrink-0">
            <AppHeader
              variant="home"
              statusBar={false}
              searchPlaceholder="MoMo mới - Trợ thủ Tài chính"
              onSearchClick={handleNavAssistant}
              onChatClick={handleNavAssistant}
              onBellClick={() => showToast('Thông báo: Bạn có 1 ưu đãi mới chưa đọc')}
            >
              {/* TopActions nằm trong slot mở rộng của header */}
              <div className="mt-1">
                <TopActions onActionClick={handleActionClick} />
              </div>
            </AppHeader>
          </div>

          {/* Vùng nội dung cuộn */}
          <div className="flex flex-col gap-3.5 px-3 -mt-36 relative z-20">
            {/* 2. WalletStrip: Nổi đè lên vùng chuyển tiếp gradient header */}
            <WalletStrip
              onActionClick={(sec) => {
                if (sec === 'finance_center') {
                  showToast('Trung Tâm Tài Chính: Tính năng minh hoạ');
                } else if (sec === 'paylater') {
                  showToast('Ví Trả Sau: Dự phòng 3.000.000đ (Mô phỏng)');
                } else if (sec === 'gold_pouch') {
                  showToast('Túi Thần Tài: Sinh lời 4%/năm (Mô phỏng)');
                } else {
                  showToast('Ví MoMo: Tính năng minh hoạ');
                }
              }}
            />

            {/* 3. QuickActionsGrid: Lưới 12 tiện ích 4×3 */}
            <QuickActionsGrid onActionClick={handleActionClick} />

            {/* 4. Khối Trợ lý AI (BriefCard): Nằm ngay sau lưới tiện ích và trước MoMo đề xuất */}
            <div className="w-full">
              <BriefCardContainer onNavigate={(target) => navigate(target)} />
            </div>

            {/* 5. MoMo đề xuất (RecommendedServices) */}
            <RecommendedServices
              onItemClick={(_id, title) => showToast(`${title}: Tính năng minh hoạ`)}
              onAllClick={() => showToast('Xem tất cả đề xuất: Tính năng minh hoạ')}
            />

            {/* 6. Có thể bạn quan tâm (PromoBanner) */}
            <PromoBanner
              onPromoClick={(id) => showToast(`Banner ${id}: Tính năng minh hoạ`)}
            />

            {/* 7. Đáng xem tuần này 🔥 (MovieCarousel) */}
            <MovieCarousel
              onMovieClick={(_id, title) => showToast(`Phim "${title}": Đặt vé thành công (Mô phỏng)`)}
              onAllClick={() => showToast('Xem tất cả phim rạp: Tính năng minh hoạ')}
            />

            {/* 8. Bắt đầu với MoMo (OnboardingChecklist) */}
            <OnboardingChecklist
              onItemClick={(_id, title) => showToast(`${title}: Tính năng minh hoạ`)}
            />

            {/* 9. SecurityNotice: Cam kết an toàn & bảo mật */}
            <SecurityNotice
              onLearnMore={() => showToast('Bảo mật MoMo đạt chuẩn quốc tế PCI DSS & SSL GlobalSign')}
            />

            {/* 10. Góp ý cải thiện */}
            <FeedbackBanner
              onFeedbackClick={() => showToast('Cảm ơn bạn đã gửi góp ý cho MoMo!')}
            />

            {/* Nhãn dữ liệu mô phỏng kín đáo */}
            <div className="flex justify-center pb-2">
              <SimulatedDataBadge label="Dữ liệu mô phỏng" />
            </div>
          </div>
        </div>

        {/* TabBar main cố định đáy (MoMo active) */}
        <div className="fixed bottom-0 left-0 right-0 z-40 max-w-mobile mx-auto">
          <TabBar variant="main" activePath="/" />
        </div>
      </MobileFrame>

      {/* Toast thông báo tương tác mô phỏng */}
      {toastMessage && (
        <Toast open={toastOpen} onOpenChange={setToOpen} variant="brand" duration={2500}>
          <ToastTitle>{toastMessage}</ToastTitle>
        </Toast>
      )}
      <ToastViewport />
    </ToastProvider>
  );
}

export default HomeScreen;
