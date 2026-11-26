import { cn } from '@/lib/utils';
import { SectionCard } from '@/patterns/SectionCard';
import { SectionHeader } from '@/patterns/SectionHeader';
import { HorizontalCarousel } from '@/patterns/HorizontalCarousel';
import { DEFAULT_PROMOS } from '../types';

export interface PromoBannerProps {
  onPromoClick?: (id: string) => void;
  className?: string;
}

/**
 * Minh họa Vector SVG tự vẽ cho phần trên của thẻ Promo:
 * - Tiêu đề chữ đen đậm lớn 2 dòng, dải nền hồng sau dòng 2
 * - Dòng phụ đen thường
 * - Nhãn nhỏ viền xám góc dưới trái
 * - Minh họa smartphone bên phải (bỏ tag "HOT" và chữ hoa hồng)
 */
function PromoGraphic({
  line1,
  line2,
  subtitle,
  tag,
}: {
  line1: string;
  line2: string;
  subtitle: string;
  tag: string;
}) {
  return (
    <div className="w-full h-44 bg-gradient-to-br from-brand-soft via-brand-surface to-brand-soft/70 p-4 flex items-center justify-between relative overflow-hidden select-none">
      {/* Background ambient decorative shapes */}
      <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-brand/10 pointer-events-none" />

      {/* Left text content */}
      <div className="flex-1 min-w-0 pr-2 z-10 flex flex-col justify-between h-full py-0.5">
        <div>
          {/* Tiêu đề CHỮ ĐEN đậm lớn 2 dòng với dải nền hồng sau dòng 2 */}
          <h4 className="text-title font-extrabold text-text leading-tight">
            <span>{line1}</span>
            <br />
            <span className="bg-brand-soft text-brand font-extrabold px-1 py-0.5 rounded-xs inline-block mt-0.5">
              {line2}
            </span>
          </h4>
          {/* Dòng phụ đen thường */}
          <p className="mt-1.5 text-caption font-normal text-text leading-tight line-clamp-2">
            {subtitle}
          </p>
        </div>

        {/* Nhãn nhỏ viền xám góc dưới trái */}
        <div className="mt-auto">
          <span className="inline-block px-1.5 py-0.5 rounded-xs border border-border text-micro text-text-muted bg-surface/80">
            {tag}
          </span>
        </div>
      </div>

      {/* Right Smartphone Vector SVG Artwork */}
      <div className="w-24 h-36 shrink-0 relative flex items-center justify-center z-10">
        <svg viewBox="0 0 90 140" className="w-full h-full text-brand drop-shadow-sm" fill="none" aria-hidden="true">
          <rect x="10" y="8" width="70" height="124" rx="14" fill="var(--color-surface)" stroke="currentColor" strokeWidth="2.5" />
          <rect x="16" y="18" width="58" height="104" rx="8" fill="var(--color-brand-surface)" />
          <rect x="36" y="11" width="18" height="4" rx="2" fill="currentColor" opacity="0.4" />
          <rect x="22" y="32" width="46" height="28" rx="4" fill="currentColor" opacity="0.85" />
          <line x1="28" y1="44" x2="52" y2="44" stroke="var(--color-surface)" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="58" cy="50" r="3" fill="var(--color-accent)" />
          <path d="M45 74 L48 66 L51 74 L59 77 L51 80 L48 88 L45 80 L37 77 Z" fill="currentColor" />
          <circle cx="28" cy="98" r="4" fill="var(--color-accent)" opacity="0.9" />
          <circle cx="62" cy="95" r="3" fill="currentColor" opacity="0.5" />
        </svg>
      </div>
    </div>
  );
}

/**
 * PromoBanner: Khối "Có thể bạn quan tâm"
 * SectionCard trắng, tiêu đề KHÔNG có chevron / nút ">".
 * Card khuyến mãi dọc:
 * - Trên: ảnh minh họa (tiêu đề đen đậm + dải hồng + smartphone)
 * - Dưới: dải trắng tiêu đề 17pt không bị cắt + phụ đề, nút pill hồng "Vào xem" bên phải
 * - Card thứ 2 bị cắt và mờ
 */
export function PromoBanner({ onPromoClick, className }: PromoBannerProps) {
  return (
    <SectionCard
      className={cn('select-none', className)}
      header={<SectionHeader title="Có thể bạn quan tâm" action="none" />}
    >
      <div className="-mx-4 -mb-2">
        <HorizontalCarousel gap="md" itemClassName="shrink-0" className="px-4 py-1">
          {DEFAULT_PROMOS.map((promo, idx) => (
            <div
              key={promo.id}
              role="button"
              tabIndex={0}
              onClick={() => onPromoClick?.(promo.id)}
              onKeyDown={(e) => e.key === 'Enter' && onPromoClick?.(promo.id)}
              className={cn(
                'w-72 rounded-lg border border-border/80 overflow-hidden cursor-pointer shadow-xs hover:shadow-card transition-all outline-none shrink-0 bg-surface',
                idx > 0 && 'opacity-70'
              )}
            >
              {/* Phần ảnh minh hoạ phía trên */}
              <PromoGraphic
                line1={promo.bannerLine1}
                line2={promo.bannerLine2}
                subtitle={promo.bannerSubtitle}
                tag={promo.bannerTag}
              />

              {/* Phía dưới dải TRẮNG: tiêu đề 17pt đầy đủ + phụ đề, nút pill hồng "Vào xem" */}
              <div className="p-3 bg-surface flex items-center justify-between gap-2 border-t border-border/40">
                <div className="flex-1 min-w-0">
                  <h4 className="text-subheading font-bold text-text leading-snug line-clamp-2">
                    {promo.title}
                  </h4>
                  <p className="mt-0.5 text-caption text-text-muted truncate">
                    {promo.subtitle}
                  </p>
                </div>

                <div className="shrink-0">
                  <button
                    type="button"
                    tabIndex={-1}
                    className="h-8 px-4 rounded-full bg-brand text-white text-caption font-bold flex items-center justify-center shadow-xs hover:bg-brand/90 transition-colors pointer-events-none"
                  >
                    {promo.ctaText ?? 'Vào xem'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </SectionCard>
  );
}

export default PromoBanner;
