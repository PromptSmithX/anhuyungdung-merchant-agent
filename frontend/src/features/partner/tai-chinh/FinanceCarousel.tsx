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
  const isProgrammaticScrollRef = useRef(false);

  // Cuộn tới card activeIndex khi khởi tạo hoặc thay đổi từ bên ngoài (e.g. ?card=1)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const children = Array.from(el.children) as HTMLElement[];
    const targetChild = children[activeIndex];
    if (targetChild) {
      const targetScroll = targetChild.offsetLeft - 12;
      if (Math.abs(el.scrollLeft - targetScroll) > 5) {
        isProgrammaticScrollRef.current = true;
        if (typeof el.scrollTo === 'function') {
          el.scrollTo({ left: targetScroll, behavior: 'instant' });
        } else {
          el.scrollLeft = targetScroll;
        }
        const timer = setTimeout(() => {
          isProgrammaticScrollRef.current = false;
        }, 150);
        return () => clearTimeout(timer);
      }
    }
  }, [activeIndex]);

  // Lắng nghe scroll để tự động xác định cột active
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let timeoutId: ReturnType<typeof setTimeout> | null = null;

    const handleScroll = () => {
      if (isProgrammaticScrollRef.current) return;
      if (timeoutId) clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        if (isProgrammaticScrollRef.current) return;
        const scrollLeft = el.scrollLeft;
        const children = Array.from(el.children) as HTMLElement[];

        let closestIdx = 0;
        let minDiff = Infinity;

        children.forEach((child, idx) => {
          const targetScroll = child.offsetLeft - 12;
          const diff = Math.abs(scrollLeft - targetScroll);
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

  // Hỗ trợ IntersectionObserver bổ trợ cho gesture swipe mượt mà
  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScrollRef.current) return;
        let bestEntry: IntersectionObserverEntry | null = null;
        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (!bestEntry || entry.intersectionRatio > bestEntry.intersectionRatio) {
              bestEntry = entry;
            }
          }
        }
        if (bestEntry && bestEntry.intersectionRatio >= 0.5) {
          const idx = Array.from(el.children).indexOf(bestEntry.target as HTMLElement);
          if (idx >= 0 && idx < FINANCE_PRODUCTS.length && idx !== activeIndex) {
            onActiveIndexChange(idx);
          }
        }
      },
      { root: el, threshold: [0.5, 0.75, 1.0] }
    );

    Array.from(el.children).forEach((child) => observer.observe(child));
    return () => observer.disconnect();
  }, [activeIndex, onActiveIndexChange]);

  const renderSimulator = (idx: number) => {
    switch (idx) {
      case 0:
        return (
          <LoanSimulator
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
            onActionClick={() => onSimulatorAction?.('Xem hạn mức của bạn')}
          />
        );
      case 2:
        return (
          <ProfitSimulator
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
        'w-full overflow-x-auto scrollbar-none snap-x snap-mandatory scroll-pl-3 flex gap-3 px-3 py-1 select-none',
        className
      )}
    >
      {FINANCE_PRODUCTS.map((product, idx) => (
        <div
          key={product.id}
          data-testid={`finance-carousel-col-${idx}`}
          style={{ width: 333 }}
          className="shrink-0 snap-start flex flex-col"
        >
          {/* Thẻ sản phẩm: đồng bộ chiều cao và nút Xem chi tiết */}
          <FinanceProductCard
            product={product}
            onDetailClick={onProductDetailClick}
            className="flex-1"
          />

          {/* Tiêu đề mô phỏng ngoài thẻ: thẳng lề với mép thẻ */}
          <div className="py-3.5">
            <h2
              className="font-bold text-text truncate leading-tight"
              style={{ fontSize: 20 }}
            >
              {SIMULATOR_TITLES[idx]}
            </h2>
          </div>

          {/* Thẻ mô phỏng: nút nằm ngay dưới nội dung, không ép cao bằng nhau */}
          <div className="w-full">{renderSimulator(idx)}</div>
        </div>
      ))}
    </div>
  );
}

export default FinanceCarousel;
