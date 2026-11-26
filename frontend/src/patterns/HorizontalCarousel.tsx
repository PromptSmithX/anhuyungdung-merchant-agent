import React, { useRef, useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { PaginationDots } from '@/ui';

export interface HorizontalCarouselProps {
  children: React.ReactNode;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
  itemClassName?: string;
  showPagination?: boolean;
  paginationTotal?: number;
  activePageIndex?: number;
  onPageChange?: (index: number) => void;
  ariaLabel?: string;
  /** Class thêm cho dải cuộn (vd đổi padding ngang) */
  contentClassName?: string;
}

/**
 * HorizontalCarousel: Băng chuyền cuộn ngang chuẩn MoMo
 * - Cuộn ngang mượt mà, scroll-snap (`snap-x snap-mandatory`)
 * - Gap 12pt (gap-3)
 * - Item cuối bị cắt ~20-30% kích thích thao tác cuộn (dùng pr-8 / pr-12)
 * - Ẩn thanh cuộn (`scrollbar-none`)
 * - Hỗ trợ PaginationDots tùy chọn
 */
export function HorizontalCarousel({
  children,
  gap = 'md',
  className,
  itemClassName,
  showPagination = false,
  paginationTotal,
  activePageIndex,
  onPageChange,
  ariaLabel = 'Băng chuyền cuộn ngang',
  contentClassName,
}: HorizontalCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [currentIndex, setCurrentIndex] = useState(activePageIndex || 0);

  const gaps = {
    sm: 'gap-2',
    md: 'gap-3',
    lg: 'gap-4',
  };

  const childrenArray = React.Children.toArray(children);
  const totalItems = paginationTotal !== undefined ? paginationTotal : childrenArray.length;

  useEffect(() => {
    if (activePageIndex !== undefined) {
      setCurrentIndex(activePageIndex);
    }
  }, [activePageIndex]);

  const handleScroll = () => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const scrollLeft = el.scrollLeft;
    const itemWidth = el.clientWidth * 0.75;
    const index = Math.round(scrollLeft / itemWidth);
    const clamped = Math.min(Math.max(index, 0), totalItems - 1);
    if (clamped !== currentIndex) {
      setCurrentIndex(clamped);
      onPageChange?.(clamped);
    }
  };

  const scrollToItem = (index: number) => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    const itemWidth = el.clientWidth * 0.75;
    el.scrollTo({
      left: index * itemWidth,
      behavior: 'smooth',
    });
    setCurrentIndex(index);
    onPageChange?.(index);
  };

  return (
    <div className={cn('w-full flex flex-col gap-3 select-none', className)}>
      <div
        ref={containerRef}
        onScroll={handleScroll}
        aria-label={ariaLabel}
        className={cn(
          'w-full flex overflow-x-auto snap-x snap-mandatory scrollbar-none px-4 pr-10',
          gaps[gap],
          contentClassName
        )}
      >
        {childrenArray.map((child, idx) => (
          <div
            key={idx}
            className={cn(
              'shrink-0 snap-start transition-transform',
              itemClassName
            )}
          >
            {child}
          </div>
        ))}
      </div>

      {showPagination && totalItems > 1 && (
        <div className="flex justify-center mt-1">
          <PaginationDots
            total={totalItems}
            current={currentIndex}
            onSelect={scrollToItem}
          />
        </div>
      )}
    </div>
  );
}
