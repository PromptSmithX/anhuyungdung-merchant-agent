import { useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { FINANCE_PRODUCTS, type FinanceProductItem } from './data';
import { FinanceProductCard } from './FinanceProductCard';

export interface FinanceCarouselProps {
  activeIndex: number;
  onActiveIndexChange: (index: number) => void;
  onProductDetailClick?: (product: FinanceProductItem) => void;
  className?: string;
}

export function FinanceCarousel({
  activeIndex,
  onActiveIndexChange,
  onProductDetailClick,
  className,
}: FinanceCarouselProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const isProgrammaticScrollRef = useRef(false);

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

  return (
    <section
      aria-label="Đặc quyền tài chính"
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
          className="w-72 shrink-0 snap-start flex"
        >
          <FinanceProductCard
            product={product}
            onDetailClick={onProductDetailClick}
            className="flex-1"
          />
        </div>
      ))}
    </section>
  );
}

export default FinanceCarousel;
