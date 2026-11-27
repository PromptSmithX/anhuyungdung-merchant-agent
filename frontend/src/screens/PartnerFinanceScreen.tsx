import { useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  MOCK_MERCHANT,
  type PartnerHeaderGradient,
  FinanceCarousel,
  PrivilegeConditions,
  FeedbackCard,
  FinanceDisclaimer,
  type FinanceProductItem,
} from '@/features/partner';

const GRADIENTS: PartnerHeaderGradient[] = ['orange', 'purple', 'peach'];

export function PartnerFinanceScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cardParam = searchParams.get('card');
  const parsedCard = cardParam !== null ? parseInt(cardParam, 10) : 0;
  const initialIndex = !isNaN(parsedCard) ? Math.max(0, Math.min(2, parsedCard)) : 0;

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(initialIndex);
  const { show, comingSoon, host: toastHost } = useFrameToast();

  const activeGradient = GRADIENTS[activeIndex] || 'orange';

  const handleProductDetail = (product: FinanceProductItem) => {
    comingSoon(product.title);
  };

  const handleSimulatorAction = (actionName: string) => {
    comingSoon(actionName);
  };

  const handleFeedback = () => {
    show('Cảm ơn bạn đã góp ý');
  };

  return (
    <PartnerLayout
      activePath="/doi-tac/tai-chinh"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
    >
      <PartnerHeader
        mode="title"
        title="Hỗ trợ tài chính"
        gradient={activeGradient}
        scrollContainerRef={scrollRef}
        onBack={() => navigate('/')}
        onHome={() => navigate('/')}
        onSupport={() => comingSoon('Hỗ trợ')}
      >
        {/* Lớp phủ gradient cam đào ở đỉnh (status bar -> lời chào) cho card Vay Nhanh */}
        {activeGradient === 'orange' && (
          <div
            aria-hidden="true"
            data-testid="header-orange-overlay"
            className="pointer-events-none absolute inset-x-0 top-0 h-48 -z-5 bg-gradient-to-b from-partner-orange/25 via-accent/10 to-transparent"
          />
        )}
        <div className="px-3 pt-6 pb-6">
          <p className="text-heading font-bold text-text leading-tight">
            <span className="font-semibold">Chủ cửa hàng </span>
            <span>{MOCK_MERCHANT.name}</span>
          </p>
          <p
            className="font-normal text-text-muted mt-1 leading-snug"
            style={{ fontSize: 17 }}
          >
            đang có những đặc quyền sau:
          </p>
        </div>
      </PartnerHeader>

      <div className="flex flex-col flex-1 pb-6">
        {/* Carousel ngang snap: Thẻ sản phẩm -> Tiêu đề -> Thẻ mô phỏng */}
        <FinanceCarousel
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          onProductDetailClick={handleProductDetail}
          onSimulatorAction={handleSimulatorAction}
        />

        {/* Điều kiện sở hữu đặc quyền */}
        <div className="px-3 mt-5">
          <PrivilegeConditions />
        </div>

        {/* Thẻ khảo sát ý kiến người dùng */}
        <div className="px-3 mt-3.5">
          <FeedbackCard onFeedback={handleFeedback} />
        </div>

        {/* Disclaimer sản phẩm tài chính */}
        <FinanceDisclaimer className="mt-2" />

        {/* Badge dữ liệu mô phỏng cuối trang */}
        <div className="flex justify-center py-4">
          <SimulatedDataBadge />
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerFinanceScreen;
