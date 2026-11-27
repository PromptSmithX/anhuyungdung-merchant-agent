import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);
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
        <div className="px-4 pb-3">
          <p className="text-title text-text">
            <span className="font-semibold">Chủ cửa hàng </span>
            <span className="font-extrabold">{MOCK_MERCHANT.name}</span>
          </p>
          <p className="text-caption text-text-muted mt-0.5">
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
          className="mt-1"
        />

        {/* Điều kiện sở hữu đặc quyền */}
        <div className="px-4 mt-5">
          <PrivilegeConditions />
        </div>

        {/* Thẻ khảo sát ý kiến người dùng */}
        <div className="px-4 mt-3.5">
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
