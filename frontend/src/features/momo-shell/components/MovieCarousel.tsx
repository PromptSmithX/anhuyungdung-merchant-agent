import { cn } from '@/lib/utils';
import { SectionCard } from '@/patterns/SectionCard';
import { HorizontalCarousel } from '@/patterns/HorizontalCarousel';
import type { MovieItem } from '../types';

export interface MovieCarouselProps {
  onMovieClick?: (id: string, title: string) => void;
  onAllClick?: () => void;
  className?: string;
}

const DEFAULT_MOVIES: MovieItem[] = [
  {
    id: 'movie_detective',
    title: 'Thám Tử Lừng Danh\nKỳ Án Tokyo',
    ratingText: '★ 9.6/10 (5.9K)',
    ageBadge: '16+',
    gradient: 'from-amber-950 via-amber-900 to-orange-800 text-amber-200',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <circle cx="55" cy="65" r="30" stroke="currentColor" strokeWidth="2.5" opacity="0.5" />
        <circle cx="55" cy="65" r="16" fill="currentColor" opacity="0.7" />
        <path d="M68 78 L88 105" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <path d="M35 30 L55 15 L75 30" stroke="var(--color-surface)" strokeWidth="2" opacity="0.6" />
      </svg>
    ),
  },
  {
    id: 'movie_flight',
    title: 'Hành Trình Rực Rỡ\nVượt Đại Dương',
    ratingText: '★ 9.2/10 (3.2K)',
    ageBadge: '18+',
    gradient: 'from-stone-900 via-amber-950 to-amber-700 text-amber-300',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <path
          d="M55 35 L58 60 L78 70 L58 74 L55 90 L52 74 L32 70 L52 60 Z"
          fill="var(--color-surface)"
          opacity="0.9"
        />
        <circle cx="55" cy="65" r="40" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.6" />
      </svg>
    ),
  },
  {
    id: 'movie_family',
    title: 'Kỳ Án Đêm Trăng\nThần Thoại',
    ratingText: '★ 9.5/10 (8.1K)',
    ageBadge: 'P',
    gradient: 'from-yellow-950 via-amber-900 to-yellow-600 text-yellow-200',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <path d="M55 40 L30 62 H80 Z" fill="var(--color-surface)" opacity="0.9" />
        <rect x="38" y="62" width="34" height="28" rx="2" fill="currentColor" opacity="0.8" />
        <circle cx="78" cy="38" r="6" fill="var(--color-surface)" />
      </svg>
    ),
  },
  {
    id: 'movie_secret',
    title: 'Biệt Đội Siêu Nhiên\nGiải Cứu',
    ratingText: '★ 9.1/10 (4.4K)',
    ageBadge: '16+',
    gradient: 'from-amber-950 via-stone-900 to-stone-700 text-amber-200',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <rect x="25" y="55" width="16" height="50" fill="currentColor" opacity="0.5" />
        <rect x="45" y="40" width="20" height="65" fill="var(--color-surface)" opacity="0.7" />
        <rect x="69" y="50" width="16" height="55" fill="currentColor" opacity="0.5" />
        <circle cx="55" cy="28" r="10" fill="var(--color-accent)" opacity="0.9" />
      </svg>
    ),
  },
];

/**
 * MovieCarousel: Khối "Đáng xem tuần này 🔥"
 * - Header: icon máy quay nét cam + tiêu đề + nút ">" đặt NGAY SAU tiêu đề, "•••" ở mép phải
 * - Poster 112×158pt bo 12, badge tuổi góc trên trái nền hồng nhạt chữ hồng
 * - Dưới poster: "★ 9.6/10 (5.9K)" (13pt regular) rồi tên phim 2 dòng 15pt REGULAR
 */
export function MovieCarousel({
  onMovieClick,
  className,
}: MovieCarouselProps) {
  return (
    <SectionCard
      className={cn('select-none', className)}
      header={
        <div className="flex items-center w-full">
          {/* Trái: Icon máy quay nét cam + tiêu đề + nút ">" đặt ngay sau tiêu đề */}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="w-5 h-5 flex items-center justify-center shrink-0" aria-hidden="true">
              <svg
                viewBox="0 0 24 24"
                className="w-5 h-5 text-accent stroke-current fill-none stroke-2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m22 8-6 4 6 4V8Z" />
                <rect width="14" height="12" x="2" y="6" rx="2" />
              </svg>
            </span>
            <h3 className="text-subheading font-bold text-text truncate">
              Đáng xem tuần này 🔥
            </h3>
            <span
              className="w-5 h-5 rounded-full bg-border/60 text-text text-caption font-bold flex items-center justify-center cursor-pointer hover:bg-border transition-colors ml-0.5 shrink-0"
              aria-label="Xem thêm phim"
            >
              ›
            </span>
          </div>

          {/* Phải: nút "•••" ở mép phải */}
          <span
            className="w-6 h-6 text-text-muted text-caption font-bold flex items-center justify-center cursor-pointer tracking-widest hover:text-text transition-colors ml-auto shrink-0"
            aria-label="Tùy chọn phim"
          >
            •••
          </span>
        </div>
      }
    >
      <div className="-mx-4 -mb-2">
        <HorizontalCarousel gap="md" itemClassName="shrink-0" className="px-4 py-1">
          {DEFAULT_MOVIES.map((movie) => (
            <div
              key={movie.id}
              role="button"
              tabIndex={0}
              onClick={() => onMovieClick?.(movie.id, movie.title)}
              onKeyDown={(e) => e.key === 'Enter' && onMovieClick?.(movie.id, movie.title)}
              className="w-28 flex flex-col cursor-pointer group outline-none shrink-0"
            >
              {/* Poster 112×158pt (w-28 h-40) bo 12pt */}
              <div
                className={cn(
                  'w-28 h-40 rounded-md relative overflow-hidden shadow-xs border border-white/20 transition-transform group-hover:scale-102 bg-gradient-to-b',
                  movie.gradient
                )}
              >
                {/* Poster graphic */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {movie.posterGraphic}
                </div>

                {/* Badge tuổi góc trên trái: nền hồng nhạt chữ hồng */}
                <div className="absolute top-2 left-2">
                  <span className="px-1.5 py-0.5 rounded-xs bg-brand-soft text-brand text-micro font-bold leading-none tracking-tight">
                    {movie.ageBadge}
                  </span>
                </div>
              </div>

              {/* Dưới poster: ★ 9.6/10 (5.9K) (13pt regular) */}
              <div className="mt-1.5 flex items-center gap-1">
                <span className="text-warning text-caption font-bold leading-none">★</span>
                <span className="text-text-muted text-caption font-normal leading-none tabular">
                  {movie.ratingText.replace('★ ', '')}
                </span>
              </div>

              {/* Tên phim 2 dòng 15pt REGULAR (không đậm, tự xuống dòng không bị cắt) */}
              <h4 className="mt-1 text-search font-normal text-text leading-snug line-clamp-2 w-full group-hover:text-brand transition-colors whitespace-pre-line">
                {movie.title}
              </h4>
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </SectionCard>
  );
}

export default MovieCarousel;
