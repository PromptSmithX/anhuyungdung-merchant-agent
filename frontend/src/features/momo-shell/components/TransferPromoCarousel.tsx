import { useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { PaginationDots } from '@/ui/PaginationDots';
import { IconBankBuilding } from '@/ui/icons';

export interface TransferPromoSlide {
  id: string;
  title: string;
  subtitle: string;
  cta: string;
}

const DEFAULT_TRANSFER_PROMOS: TransferPromoSlide[] = [
  {
    id: 'bank-transfer',
    title: 'Chuyển tiền ngân hàng',
    subtitle: 'Miễn phí chuyển tiền với Túi và Quỹ',
    cta: 'Thử ngay',
  },
  {
    id: 'gold-pouch',
    title: 'Túi Thần Tài',
    subtitle: 'Nạp rút linh hoạt, sinh lời mỗi ngày',
    cta: 'Thử ngay',
  },
];

export interface TransferPromoCarouselProps {
  slides?: TransferPromoSlide[];
  onSlideClick?: (id: string) => void;
  className?: string;
}

/** Carousel "Chuyển tiền ngân hàng / Thử ngay" ở tab Rút tiền (nap_rut_3). */
export function TransferPromoCarousel({
  slides = DEFAULT_TRANSFER_PROMOS,
  onSlideClick,
  className,
}: TransferPromoCarouselProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const handleScroll = () => {
    const el = ref.current;
    if (!el || slides.length < 2) return;
    const max = el.scrollWidth - el.clientWidth;
    const ratio = max > 0 ? el.scrollLeft / max : 0;
    setIndex(Math.round(ratio * (slides.length - 1)));
  };

  const goTo = (i: number) => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: (max * i) / Math.max(slides.length - 1, 1), behavior: 'smooth' });
    setIndex(i);
  };

  return (
    <div className={cn('w-full flex flex-col items-center gap-2', className)}>
      <div
        ref={ref}
        onScroll={handleScroll}
        aria-label="Gợi ý chuyển tiền"
        className="w-full flex gap-2 overflow-x-auto snap-x snap-mandatory scrollbar-none"
      >
        {slides.map((s) => (
          <div
            key={s.id}
            className="snap-start shrink-0 w-19/20 h-14.5 bg-surface rounded-md flex items-center gap-2.5 pl-2.5 pr-2.5"
          >
            <IconBankBuilding size={20} className="shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="text-title font-semibold text-text truncate leading-tight">
                {s.title}
              </div>
              <div className="text-body text-text-muted truncate leading-tight tracking-tight mt-0.5">
                {s.subtitle}
              </div>
            </div>
            <button
              type="button"
              onClick={() => onSlideClick?.(s.id)}
              className="shrink-0 h-7 px-2 rounded-sm border border-brand text-brand text-body font-semibold cursor-pointer"
            >
              {s.cta}
            </button>
          </div>
        ))}
      </div>
      <PaginationDots total={slides.length} current={index} onSelect={goTo} />
    </div>
  );
}

export default TransferPromoCarousel;
