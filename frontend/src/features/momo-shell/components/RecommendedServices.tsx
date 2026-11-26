import { cn } from '@/lib/utils';
import { HorizontalCarousel } from '@/patterns/HorizontalCarousel';
import { DEFAULT_RECOMMENDED } from '../types';

export interface RecommendedServicesProps {
  onItemClick?: (id: string, title: string) => void;
  onAllClick?: () => void;
  className?: string;
}

/**
 * RecommendedServices: Khối "MoMo đề xuất" phẳng trên nền trắng
 * - Tiêu đề: 18-20pt bold (không chevron, không "Xem tất cả")
 * - 1 hàng cuộn ngang 5 mục icon nét màu ~36pt + nhãn 14pt regular
 */
export function RecommendedServices({
  onItemClick,
  className,
}: RecommendedServicesProps) {
  return (
    <section
      aria-label="MoMo đề xuất"
      className={cn('w-full select-none py-1', className)}
    >
      <h2 className="text-title font-bold text-text mb-2.5 px-1">
        MoMo đề xuất
      </h2>

      <div className="-mx-1">
        <HorizontalCarousel gap="md" itemClassName="shrink-0" className="px-1 py-1">
          {DEFAULT_RECOMMENDED.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onItemClick?.(item.id, item.title)}
              onKeyDown={(e) => e.key === 'Enter' && onItemClick?.(item.id, item.title)}
              className="w-18 flex flex-col items-center text-center cursor-pointer group outline-none shrink-0"
            >
              <div className="w-9 h-9 flex items-center justify-center transition-transform group-hover:scale-105 shrink-0">
                {item.icon}
              </div>

              <span className="mt-1.5 text-caption font-normal text-text text-center leading-snug whitespace-pre-line line-clamp-2 min-h-7 flex items-center justify-center">
                {item.title}
              </span>
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </section>
  );
}

export default RecommendedServices;
