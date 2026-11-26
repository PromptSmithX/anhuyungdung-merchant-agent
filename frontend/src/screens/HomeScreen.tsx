import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppHeader } from '@/patterns/AppHeader';
import { TabBar } from '@/patterns/TabBar';
import { MobileFrame } from '@/patterns/MobileFrame';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  IconTabMomo,
  IconTabDiscount,
  IconTabQrFloating,
  IconTabHistory,
  IconTabProfile,
} from '@/ui/icons';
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
import { usePromoStore } from '@/features/promo';
import { Toast, ToastProvider, ToastViewport, ToastTitle } from '@/ui/Toast';

export function HomeScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastOpen, setToOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const promoStatus = usePromoStore(
    (s) => s.items['rec-vip-winback']?.status ?? 'draft'
  );

  // Hỗ trợ tham số ?approved=1 để xem/chụp ảnh trạng thái sau duyệt trên trang chủ
  useEffect(() => {
    if (searchParams.get('approved') === '1') {
      usePromoStore.getState().setStatus('rec-vip-winback', 'approved');
    }
  }, [searchParams]);

  const showToast = useCallback((msg: string = 'Tính năng minh hoạ') => {
    setToastMessage(msg);
    setToOpen(false);
    // Re-open on next tick
    setTimeout(() => setToOpen(true), 10);
  }, []);

  const handleActionClick = useCallback(
    (id: string, label: string) => {
      if (id === 'receive') {
        navigate('/nhan-tien');
        return;
      }
      showToast(`${label}: Tính năng minh hoạ`);
    },
    [showToast, navigate]
  );

  const handleNavAssistant = useCallback(() => {
    navigate('/assistant');
  }, [navigate]);

  // Cuộn trang: đổi nhãn nút giữa từ "QR ngân hàng" sang "Quét mọi QR"
  useEffect(() => {
    const checkScroll = () => {
      const el = scrollContainerRef.current;
      const top = window.scrollY || el?.scrollTop || document.documentElement.scrollTop || 0;
      setIsScrolled(top > 50);
    };

    window.addEventListener('scroll', checkScroll, { passive: true });
    const el = scrollContainerRef.current;
    if (el) {
      el.addEventListener('scroll', checkScroll, { passive: true });
    }
    return () => {
      window.removeEventListener('scroll', checkScroll);
      if (el) el.removeEventListener('scroll', checkScroll);
    };
  }, []);

  const tabItems = useMemo(
    () => [
      {
        id: 'momo',
        label: 'MoMo',
        to: '/',
        icon: <IconTabMomo size={26} />,
      },
      {
        id: 'deals',
        label: 'Ưu đãi',
        to: '/deals',
        icon: <IconTabDiscount size={26} />,
      },
      {
        id: 'qr',
        label: isScrolled ? 'Quét mọi QR' : 'QR ngân hàng',
        to: '/qr',
        icon: <IconTabQrFloating size={24} className="text-white" />,
        isFloating: true,
      },
      {
        id: 'history',
        label: 'Giao dịch',
        to: '/history',
        icon: <IconTabHistory size={26} />,
      },
      {
        id: 'profile',
        label: 'Tôi',
        to: '/profile',
        icon: <IconTabProfile size={26} />,
      },
    ],
    [isScrolled]
  );

  return (
    <ToastProvider swipeDirection="up">
      <MobileFrame
        className="bg-header-home"
        contentClassName="p-0 overflow-x-hidden relative"
      >
        <div
          ref={scrollContainerRef}
          className="relative w-full min-h-full flex flex-col bg-bg text-text pb-28"
        >
          {/* 1. Header Home (Xanh lime + vân sóng, pb-3 để WalletStrip bắt đầu ngay dưới TopActions) */}
          <div className="w-full shrink-0">
            <AppHeader
              variant="home"
              statusBar={false}
              className="pb-3"
              searchPlaceholder="MoMo mới - Trợ thủ Tài chính"
              onSearchClick={handleNavAssistant}
              onChatClick={handleNavAssistant}
              onBellClick={() => showToast('Thông báo: Bạn có 1 ưu đãi mới chưa đọc')}
            >
              {/* TopActions: 4 nút tiện ích đỉnh (tile 40pt + nhãn đầy đủ) */}
              <div className="mt-1">
                <TopActions onActionClick={handleActionClick} />
              </div>
            </AppHeader>
          </div>

          {/* Vùng nội dung cuộn (bắt đầu ngay dưới nhãn TopActions) */}
          <div className="flex flex-col gap-3.5 px-3 -mt-4 relative z-20">
            {/* 2. WalletStrip: Thẻ tóm tắt ví 4 cột */}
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

            {/* 3. QuickActionsGrid: Lưới 12 tiện ích 4×3 đặt trực tiếp trên nền trắng */}
            <QuickActionsGrid onActionClick={handleActionClick} />

            {/* 4. Khối Trợ lý AI (BriefCard compact): 3 dòng tóm tắt + 1 insight nổi bật + nút */}
            <div className="w-full">
              <BriefCardContainer
                compact
                onNavigate={(target) => navigate(target)}
                recommendationStatus={promoStatus}
              />
            </div>

            {/* 5. MoMo đề xuất (RecommendedServices phẳng) */}
            <RecommendedServices
              onItemClick={(_id, title) => showToast(`${title}: Tính năng minh hoạ`)}
            />

            {/* 6. Có thể bạn quan tâm (PromoBanner dạng card dọc) */}
            <PromoBanner
              onPromoClick={(id) => showToast(`Banner ${id}: Tính năng minh hoạ`)}
            />

            {/* 7. Đáng xem tuần này 🔥 (MovieCarousel) */}
            <MovieCarousel
              onMovieClick={(_id, title) => showToast(`Phim "${title}": Đặt vé thành công (Mô phỏng)`)}
            />

            {/* 8. Bắt đầu với MoMo (OnboardingChecklist) */}
            <OnboardingChecklist
              onItemClick={(_id, title) => showToast(`${title}: Tính năng minh hoạ`)}
            />

            {/* 9. SecurityNotice: Nền xanh-xám rất nhạt + khiên 3D hồng to */}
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

        {/* TabBar main cố định đáy viewport */}
        <div className="fixed bottom-0 left-0 right-0 z-40 max-w-mobile mx-auto">
          <TabBar variant="main" items={tabItems} activePath="/" />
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
