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
 * Minh hoạ Vector SVG tự vẽ cho thẻ PromoBanner: hình quà, tia sáng và thẻ chi tiêu
 */
function PromoIllustration({ tone = 'pink' }: { tone?: 'pink' | 'gold' }) {
  const isPink = tone === 'pink';
  const accentClass = isPink ? 'text-brand' : 'text-accent';

  return (
    <svg
      viewBox="0 0 140 120"
      className={cn('w-32 h-28 pointer-events-none select-none drop-shadow-sm', accentClass)}
      fill="none"
      aria-hidden="true"
    >
      {/* Background soft glow bubble */}
      <circle cx="80" cy="65" r="45" fill="currentColor" opacity="0.12" />

      {/* Credit card floating */}
      <rect
        x="25"
        y="25"
        width="80"
        height="50"
        rx="8"
        transform="rotate(-12 65 50)"
        fill="currentColor"
        opacity="0.85"
      />
      <rect
        x="30"
        y="42"
        width="16"
        height="12"
        rx="2"
        transform="rotate(-12 65 50)"
        fill="var(--color-surface)"
        opacity="0.9"
      />
      <line
        x1="30"
        y1="60"
        x2="95"
        y2="46"
        stroke="var(--color-surface)"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.4"
      />

      {/* Gift box in front */}
      <rect x="65" y="55" width="45" height="42" rx="6" fill="var(--color-surface)" stroke="currentColor" strokeWidth="1.5" />
      <path d="M65 72 H110" stroke="currentColor" strokeWidth="3" />
      <path d="M87 55 V97" stroke="currentColor" strokeWidth="3" />

      {/* Bow */}
      <path
        d="M75 52 C70 44, 80 42, 87 52 C94 42, 104 44, 99 52"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Sparkles */}
      <path d="M22 18 L25 10 L28 18 L36 21 L28 24 L25 32 L22 24 L14 21 Z" fill="currentColor" opacity="0.85" />
      <circle cx="118" cy="30" r="3" fill="currentColor" opacity="0.6" />
      <circle cx="15" cy="65" r="2.5" fill="currentColor" opacity="0.6" />
    </svg>
  );
}

/**
 * PromoBanner: Khối "Có thể bạn quan tâm"
 * Card nền hồng nhạt, minh hoạ SVG tự vẽ, nút pill "Vào xem" hồng, card kế bên bị cắt kích thích cuộn.
 */
export function PromoBanner({ onPromoClick, className }: PromoBannerProps) {
  return (
    <SectionCard
      className={cn('select-none', className)}
      header={<SectionHeader title="Có thể bạn quan tâm" action="chevron" />}
    >
      <div className="-mx-4 -mb-2">
        <HorizontalCarousel gap="md" itemClassName="shrink-0" className="px-4 py-1">
          {DEFAULT_PROMOS.map((promo) => (
            <div
              key={promo.id}
              role="button"
              tabIndex={0}
              onClick={() => onPromoClick?.(promo.id)}
              onKeyDown={(e) => e.key === 'Enter' && onPromoClick?.(promo.id)}
              className={cn(
                'w-72 h-32 rounded-lg p-3.5 flex items-center justify-between cursor-pointer border relative overflow-hidden transition-all hover:shadow-card outline-none shrink-0',
                promo.tone === 'pink'
                  ? 'bg-gradient-to-br from-brand-soft to-surface border-brand-border/40'
                  : 'bg-gradient-to-br from-warning/10 to-surface border-warning/40'
              )}
            >
              {/* Left content */}
              <div className="flex flex-col justify-between h-full z-10 max-w-44">
                <div>
                  <span
                    className={cn(
                      'text-micro font-bold uppercase tracking-wider',
                      promo.tone === 'pink' ? 'text-brand' : 'text-accent'
                    )}
                  >
                    {promo.tag}
                  </span>
                  <h4 className="mt-0.5 text-body font-bold text-text leading-snug whitespace-pre-line">
                    {promo.title}
                  </h4>
                  <p className="mt-0.5 text-caption text-text-muted truncate">
                    {promo.description}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    tabIndex={-1}
                    className="h-7 px-3.5 rounded-full bg-brand text-white text-caption font-bold flex items-center justify-center shadow-xs hover:bg-brand/90 transition-colors pointer-events-none"
                  >
                    {promo.ctaText ?? 'Vào xem'}
                  </button>
                </div>
              </div>

              {/* Right illustration */}
              <div className="absolute right-0 bottom-0 top-0 flex items-center justify-center pointer-events-none">
                <PromoIllustration tone={promo.tone} />
              </div>
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </SectionCard>
  );
}

export default PromoBanner;
