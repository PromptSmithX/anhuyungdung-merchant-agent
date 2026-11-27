import { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { FINANCE_PRODUCTS, type FinanceProductItem } from './data';
import { FinanceProductCard } from './FinanceProductCard';
import { LoanSimulator } from './LoanSimulator';
import { PayLaterSimulator } from './PayLaterSimulator';
import { ProfitSimulator } from './ProfitSimulator';

export interface FinanceCarouselProps {
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onProductDetailClick?: (product: FinanceProductItem) => void;
  onSimulatorAction?: (actionName: string) => void;
  className?: string;
}

const SIMULATOR_TITLES = [
  'Mô phỏng tiền vay',
  'Mô phỏng tiền phải trả',
  'Mô phỏng tiền sinh lời',
];

export function FinanceCarousel({
  activeIndex,
  onActiveIndexChange,
  onProductDetailClick,
  onSimulatorAction,
  className,
}: FinanceCarouselProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Lắng nghe scroll để tự động xác định cột active
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        const { scrollLeft, clientWidth } = el;
        const center = scrollLeft + clientWidth / 2;
        const children = Array.from(el.children) as HTMLElement[];

        let closestIdx = 0;
        let minDiff = Infinity;

        children.forEach((child, idx) => {
          const childCenter = child.offsetLeft + child.offsetWidth / 2;
          const diff = Math.abs(center - childCenter);
          if (diff < minDiff) {
            minDiff = diff;
            closestIdx = idx;
          }
        });

        if (closestIdx !== activeIndex && closestIdx >= 0 && closestIdx < FINANCE_PRODUCTS.length) {
          onActiveIndexChange(closestIdx);
        }
      }, 50);
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      el.removeEventListener('scroll', handleScroll);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, [activeIndex, onActiveIndexChange]);

  const renderSimulator = (idx: number) => {
    switch (idx) {
      case 0:
        return (
          <LoanSimulator
            className="flex-1"
            onActionClick={(type) =>
              onSimulatorAction?.(
                type === 'all-loans' ? 'Kiểm tra tất cả gói vay' : 'Kiểm tra gói ứng nhanh'
              )
            }
          />
        );
      case 1:
        return (
          <PayLaterSimulator
            className="flex-1"
            onActionClick={() => onSimulatorAction?.('Xem hạn mức của bạn')}
          />
        );
      case 2:
        return (
          <ProfitSimulator
            className="flex-1"
            onActionClick={() => onSimulatorAction?.('Sinh lời ngay')}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={containerRef}
      className={cn(
        'w-full overflow-x-auto scrollbar-none snap-x snap-mandatory flex gap-3 px-4 py-1 select-none',
        className
      )}
    >
      {FINANCE_PRODUCTS.map((product, idx) => (
        <div
          key={product.id}
          data-testid={`finance-carousel-col-${idx}`}
          className="w-5/6 shrink-0 snap-center flex flex-col"
        >
          {/* Thẻ sản phẩm: đồng bộ chiều cao và nút Xem chi tiết */}
          <FinanceProductCard
            product={product}
            onDetailClick={onProductDetailClick}
            className="flex-1"
          />

          {/* Tiêu đề mô phỏng ngoài thẻ */}
          <div className="py-3">
            <h2 className="text-subheading font-bold text-text truncate">
              {SIMULATOR_TITLES[idx]}
            </h2>
          </div>

          {/* Thẻ mô phỏng: đồng bộ chiều cao */}
          <div className="flex-1 flex flex-col">{renderSimulator(idx)}</div>
        </div>
      ))}
    </div>
  );
}

export default FinanceCarousel;
