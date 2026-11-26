import { cn } from '@/lib/utils';
import { SectionCard } from '@/patterns/SectionCard';
import { SectionHeader } from '@/patterns/SectionHeader';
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
    title: 'Thám Tử Siêu Phàm',
    genre: 'Hành động, Hài',
    rating: 9.2,
    ageBadge: '16+',
    gradient: 'from-slate-900 via-slate-800 to-sky-700 text-sky-300',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <circle cx="55" cy="65" r="30" stroke="currentColor" strokeWidth="3" opacity="0.4" />
        <circle cx="55" cy="65" r="16" fill="currentColor" opacity="0.6" />
        <path d="M68 78 L88 105" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        <path d="M35 30 L55 15 L75 30" stroke="var(--color-surface)" strokeWidth="2" opacity="0.5" />
      </svg>
    ),
  },
  {
    id: 'movie_flight',
    title: 'Chuyến Bay Cuối Cùng',
    genre: 'Kỳ ảo, Giật gân',
    rating: 8.8,
    ageBadge: '18+',
    gradient: 'from-rose-950 via-rose-900 to-rose-600 text-rose-300',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <path
          d="M55 35 L58 60 L78 70 L58 74 L55 90 L52 74 L32 70 L52 60 Z"
          fill="var(--color-surface)"
          opacity="0.85"
        />
        <circle cx="55" cy="65" r="40" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.5" />
      </svg>
    ),
  },
  {
    id: 'movie_family',
    title: 'Gia Đình Hạnh Phúc',
    genre: 'Hoạt hình, Gia đình',
    rating: 9.5,
    ageBadge: 'P',
    gradient: 'from-amber-950 via-amber-800 to-amber-500 text-amber-200',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <path d="M55 40 L30 62 H80 Z" fill="var(--color-surface)" opacity="0.9" />
        <rect x="38" y="62" width="34" height="28" rx="2" fill="currentColor" opacity="0.8" />
        <rect x="50" y="74" width="10" height="16" rx="1" fill="var(--color-text)" opacity="0.7" />
        <circle cx="78" cy="38" r="6" fill="var(--color-surface)" />
      </svg>
    ),
  },
  {
    id: 'movie_secret',
    title: 'Bí Mật Thành Phố',
    genre: 'Trinh thám, Ly kỳ',
    rating: 8.6,
    ageBadge: '16+',
    gradient: 'from-indigo-950 via-indigo-900 to-indigo-600 text-indigo-300',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <rect x="25" y="55" width="16" height="50" fill="currentColor" opacity="0.4" />
        <rect x="45" y="40" width="20" height="65" fill="var(--color-surface)" opacity="0.6" />
        <rect x="69" y="50" width="16" height="55" fill="currentColor" opacity="0.4" />
        <circle cx="55" cy="28" r="10" fill="var(--color-accent)" opacity="0.85" />
      </svg>
    ),
  },
  {
    id: 'movie_cosmos',
    title: 'Hành Tinh Kỳ Ảo',
    genre: 'Khoa học viễn tưởng',
    rating: 9.0,
    ageBadge: '13+',
    gradient: 'from-emerald-950 via-emerald-800 to-emerald-600 text-emerald-300',
    posterGraphic: (
      <svg viewBox="0 0 110 155" className="w-full h-full" fill="none" aria-hidden="true">
        <circle cx="55" cy="65" r="22" fill="currentColor" opacity="0.8" />
        <ellipse cx="55" cy="65" rx="38" ry="10" stroke="var(--color-surface)" strokeWidth="2.5" opacity="0.6" transform="rotate(-25 55 65)" />
        <circle cx="85" cy="35" r="3" fill="var(--color-surface)" />
        <circle cx="28" cy="95" r="2" fill="var(--color-surface)" />
      </svg>
    ),
  },
];

/**
 * MovieCarousel: Khối "Đáng xem tuần này 🔥" dạng cuộn ngang
 * Poster phim được vẽ vector nghệ thuật kèm gradient (KHÔNG dùng poster thật)
 * Bo góc 12pt, badge tuổi, rating sao vàng
 */
export function MovieCarousel({
  onMovieClick,
  onAllClick,
  className,
}: MovieCarouselProps) {
  return (
    <SectionCard
      className={cn('select-none', className)}
      header={
        <SectionHeader
          title="Đáng xem tuần này 🔥"
          action="all"
          onActionClick={onAllClick}
        />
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
              {/* Poster card w-28 h-40 */}
              <div
                className={cn(
                  'w-28 h-40 rounded-md relative overflow-hidden shadow-xs border border-white/20 transition-transform group-hover:scale-102 bg-gradient-to-b',
                  movie.gradient
                )}
              >
                {/* Vector artwork */}
                <div className="absolute inset-0 flex items-center justify-center">
                  {movie.posterGraphic}
                </div>

                {/* Badge tuổi (top-left) */}
                <div className="absolute top-2 left-2">
                  <span className="px-1.5 py-0.5 rounded-xs bg-black/65 backdrop-blur-xs text-white text-micro font-bold leading-none tracking-tight">
                    {movie.ageBadge}
                  </span>
                </div>

                {/* Rating sao (bottom-left) */}
                <div className="absolute bottom-2 left-2 flex items-center gap-1 bg-black/65 backdrop-blur-xs px-1.5 py-0.5 rounded-xs">
                  <span className="text-warning text-caption font-bold leading-none">★</span>
                  <span className="text-white text-caption font-bold leading-none tabular">
                    {movie.rating.toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Tên phim + thể loại */}
              <h4 className="mt-1.5 text-caption font-bold text-text truncate w-full group-hover:text-brand transition-colors">
                {movie.title}
              </h4>
              <p className="mt-0.5 text-micro text-text-muted truncate w-full">
                {movie.genre}
              </p>
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </SectionCard>
  );
}

export default MovieCarousel;
