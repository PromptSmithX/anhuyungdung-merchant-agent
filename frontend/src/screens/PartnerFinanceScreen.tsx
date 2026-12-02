import { useState, useRef, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useFrameToast } from '@/patterns/useFrameToast';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  PartnerLayout,
  PartnerHeader,
  MOCK_MERCHANT,
  type PartnerHeaderGradient,
  FinanceCarousel,
  LoanSimulator,
  PrivilegeConditions,
  FeedbackCard,
  FinanceDisclaimer,
  MoniFloatingButton,
  chatHref,
  type FinanceProductItem,
} from '@/features/partner';

const GRADIENTS: PartnerHeaderGradient[] = ['peach', 'pink'];
const DEFAULT_ARTIFACT_VERSION = 'snap-2026-11-30-v1';

export function PartnerFinanceScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const cardParam = searchParams.get('card');
  const parsedCard = cardParam !== null ? parseInt(cardParam, 10) : 0;
  const initialIndex = !isNaN(parsedCard) ? Math.max(0, Math.min(1, parsedCard)) : 0;

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(initialIndex);
  const { show, comingSoon, host: toastHost } = useFrameToast();

  useEffect(() => {
    setActiveIndex(initialIndex);
  }, [initialIndex]);

  const activeGradient = GRADIENTS[activeIndex] || 'peach';

  const handleProductDetail = (product: FinanceProductItem) => {
    comingSoon(product.title);
  };

  const handleSimulatorAction = () => {
    comingSoon('Kiểm tra tất cả gói vay');
  };

  const handleFeedback = () => {
    show('Cảm ơn bạn đã góp ý');
  };

  return (
    <PartnerLayout
      activePath="/doi-tac/tai-chinh"
      scrollRef={scrollRef}
      frameOverlay={toastHost}
      overlay={
        <MoniFloatingButton
          to={chatHref(
            { source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION },
            undefined,
            'finance_perks'
          )}
          onNavigate={navigate}
        />
      }
    >
      <PartnerHeader
        mode="title"
        title="Hỗ trợ tài chính"
        gradient={activeGradient}
        scrollContainerRef={scrollRef}
        onBack={() => navigate('/doi-tac/tong-quan')}
        onHome={() => navigate('/')}
        onSupport={() =>
          navigate(
            chatHref(
              { source: 'overview', artifactVersion: DEFAULT_ARTIFACT_VERSION },
              undefined,
              'golden_hour'
            )
          )
        }
      >
        <div
          aria-hidden="true"
          data-testid="header-gradient-overlay"
          className={cn(
            'pointer-events-none absolute inset-x-0 top-0 h-48 -z-5 transition-opacity duration-300',
            activeGradient === 'peach' &&
              'bg-gradient-to-b from-partner-peach-soft via-partner-cream/40 to-transparent',
            activeGradient === 'pink' &&
              'bg-gradient-to-b from-brand-surface via-brand-soft/40 to-transparent'
          )}
        />
        <div className="px-3 pt-4 pb-4">
          <p className="text-subheading font-bold text-text leading-tight">
            <span className="font-semibold">Chủ cửa hàng </span>
            <span>{MOCK_MERCHANT.name}</span>
          </p>
          <p className="text-body font-normal text-text-muted mt-1 leading-snug">
            đang có những đặc quyền sau:
          </p>
        </div>
      </PartnerHeader>

      <div className="flex flex-col flex-1 gap-4 pb-20">
        {/* Carousel ngang snap: Vay Nhanh & Ví Trả Sau */}
        <FinanceCarousel
          activeIndex={activeIndex}
          onActiveIndexChange={setActiveIndex}
          onProductDetailClick={handleProductDetail}
        />

        {/* Mô phỏng tiền vay */}
        <section className="px-3 flex flex-col gap-2.5">
          <h2 className="text-heading font-bold text-text">Mô phỏng tiền vay</h2>
          <LoanSimulator onActionClick={handleSimulatorAction} />
        </section>

        {/* Điều kiện sở hữu đặc quyền */}
        <div className="px-3">
          <PrivilegeConditions />
        </div>

        {/* Thẻ khảo sát ý kiến người dùng */}
        <div className="px-3">
          <FeedbackCard onFeedback={handleFeedback} />
        </div>

        {/* Disclaimer sản phẩm tài chính */}
        <FinanceDisclaimer />

        {/* Badge dữ liệu mô phỏng cuối trang */}
        <div className="flex justify-center py-2">
          <SimulatedDataBadge />
        </div>
      </div>
    </PartnerLayout>
  );
}

export default PartnerFinanceScreen;
