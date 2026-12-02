import { useState } from 'react';
import { cn } from '@/lib/utils';
import type { NewsPost } from './data';
import {
  IconStorePink,
  IconVerifiedPink,
  IconGlobe,
  IconThumbUp,
  IconSpeechBubble,
} from '@/ui/icons/partner/OverviewIcons';

export interface NewsPostCardProps {
  post: NewsPost;
  onPostClick?: (post: NewsPost) => void;
  className?: string;
}

export function NewsPostCard({ post, onPostClick, className }: NewsPostCardProps) {
  const [likes, setLikes] = useState(post.likesCount);
  const [isLiked, setIsLiked] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked((prev) => {
      const next = !prev;
      setLikes((c) => (next ? c + 1 : c - 1));
      return next;
    });
  };

  const cleanCtaText = post.ctaText.replace(/\s*›\s*$/, '');

  return (
    <div
      onClick={() => onPostClick?.(post)}
      className={cn(
        'snap-start w-news-card bg-surface border border-border/80 rounded-2xl p-3.5 shadow-card flex flex-col justify-between select-none',
        onPostClick && 'cursor-pointer hover:border-brand/50 transition-colors',
        className
      )}
    >
      <div>
        {/* Header: avatar tròn + Tên "Đối tác MoMo" 16 medium + verified tick + thời gian */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-brand-soft border border-brand-border/30 flex items-center justify-center shrink-0">
            <IconStorePink size={18} />
          </div>

          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="text-title font-medium text-text truncate">
                {post.author}
              </span>
              <IconVerifiedPink size={13} className="shrink-0" />
            </div>
            <div className="flex items-center gap-1 text-caption text-text-subtle">
              <span>{post.timeAgo}</span>
              <span>•</span>
              <IconGlobe size={11} className="shrink-0" />
            </div>
          </div>
        </div>

        {/* Nội dung 16 regular, 2 dòng */}
        <p className="text-title font-normal text-text line-clamp-2 mt-2 leading-snug">
          {post.content}
        </p>

        {/* Khối poster cao ~270pt */}
        <div className="w-full mt-2.5 rounded-xl overflow-hidden border border-border/60 flex flex-col h-poster">
          {post.theme === 'red' && (
            <div className="w-full h-full flex flex-col">
              {/* Nửa trên poster: hồng nhạt có họa tiết */}
              <div
                className="w-full bg-brand-surface px-2.5 py-3 flex flex-col gap-1 relative overflow-hidden"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, var(--color-brand-border) 0, var(--color-brand-border) 2px, transparent 0, transparent 8px)',
                }}
              >
                {/* Tiêu đề poster ~22-26 extrabold 1 dòng */}
                <span className="text-poster-title font-black text-text leading-tight tracking-tighter whitespace-nowrap">
                  {post.posterTitle}
                </span>

                {/* Dải đỏ "Tri ân tặng voucher" to (~20-24 bold, chữ trắng nghiêng nhẹ) */}
                <div className="self-start bg-partner-red text-white text-poster-badge font-bold italic px-2.5 py-0.5 rounded shadow-sm leading-tight tracking-tight">
                  {post.posterBadge}
                </div>

                <span className="text-label font-medium text-text-muted mt-0.5">
                  {post.posterHighlight}
                </span>
              </div>

              {/* Nửa dưới poster: Khối lịch để bàn đỏ 3D chiếm phần dưới */}
              <div className="w-full flex-1 bg-gradient-to-b from-rose-950 to-red-950 relative flex items-center justify-center overflow-hidden">
                <svg viewBox="0 0 270 145" className="w-full h-full" fill="none" aria-hidden="true">
                  <ellipse cx="135" cy="75" rx="85" ry="55" fill="var(--color-partner-red)" fillOpacity="0.4" />
                  
                  {/* Lịch để bàn đỏ 3D */}
                  <g transform="translate(45, 8)">
                    {/* Chân đế lịch */}
                    <path d="M10 18 L150 18 L160 125 L0 125 Z" fill="var(--color-partner-calendar-dark)" />
                    {/* Tờ lịch trắng */}
                    <rect x="8" y="20" width="144" height="102" rx="6" fill="var(--color-surface)" stroke="var(--color-partner-red)" strokeWidth="1" />
                    {/* Băng rôn đỏ đầu trang lịch */}
                    <rect x="8" y="20" width="144" height="26" rx="6" fill="var(--color-partner-calendar-red)" />
                    <rect x="8" y="40" width="144" height="6" fill="var(--color-partner-calendar-red)" />

                    {/* Vòng lò xo */}
                    <g fill="var(--color-border)">
                      <rect x="22" y="14" width="4" height="12" rx="2" stroke="var(--color-text-muted)" strokeWidth="0.5" />
                      <rect x="58" y="14" width="4" height="12" rx="2" stroke="var(--color-text-muted)" strokeWidth="0.5" />
                      <rect x="94" y="14" width="4" height="12" rx="2" stroke="var(--color-text-muted)" strokeWidth="0.5" />
                      <rect x="130" y="14" width="4" height="12" rx="2" stroke="var(--color-text-muted)" strokeWidth="0.5" />
                    </g>
                    <text x="80" y="37" textAnchor="middle" fill="var(--color-surface)" fontSize="9.5" fontWeight="bold" letterSpacing="0.5">
                      {post.posterCalendar}
                    </text>

                    {/* Con số 50% */}
                    <text x="48" y="96" textAnchor="middle" fill="var(--color-partner-calendar-red)" fontSize="44" fontWeight="900" letterSpacing="-1">
                      50
                    </text>
                    <text x="82" y="75" fill="var(--color-partner-calendar-red)" fontSize="22" fontWeight="900">
                      %
                    </text>

                    {/* Loa MoMo hồng bên cạnh */}
                    <g transform="translate(98, 48)">
                      <rect x="0" y="0" width="40" height="54" rx="7" fill="var(--color-brand)" stroke="var(--color-surface)" strokeWidth="1.5" />
                      <rect x="6" y="8" width="28" height="28" rx="3" fill="var(--color-surface)" />
                      <rect x="10" y="12" width="6" height="6" fill="var(--color-brand)" />
                      <rect x="24" y="12" width="6" height="6" fill="var(--color-brand)" />
                      <rect x="10" y="26" width="6" height="6" fill="var(--color-brand)" />
                      <rect x="18" y="18" width="4" height="4" fill="var(--color-brand-strong)" />
                      <rect x="6" y="42" width="28" height="7" rx="2" fill="var(--color-partner-red)" />
                    </g>
                  </g>

                  {/* Logo momo ở góc đáy trái */}
                  <g transform="translate(18, 118)">
                    <text x="0" y="16" fill="var(--color-surface)" fillOpacity="0.85" fontSize="11" fontWeight="bold" letterSpacing="-0.5">
                      momo
                    </text>
                  </g>
                </svg>
              </div>
            </div>
          )}

          {post.theme === 'blue' && (
            <div className="w-full h-full flex flex-col">
              <div className="w-full bg-sky-50 px-3.5 py-3 flex flex-col gap-1">
                <span className="text-poster-title font-black text-text leading-tight">
                  {post.posterTitle}
                </span>
                <span className="self-start bg-partner-link-blue text-white text-banner-title font-bold px-2 py-0.5 rounded shadow-xs">
                  {post.posterBadge}
                </span>
                <span className="text-label font-medium text-text-muted mt-0.5">
                  {post.posterHighlight}
                </span>
              </div>
              <div className="w-full flex-1 bg-gradient-to-b from-blue-600 to-indigo-900 p-4 flex flex-col items-center justify-center text-white">
                <span className="text-caption font-bold">{post.posterCalendar}</span>
                <span className="text-title font-black mt-1">MIỄN PHÍ DỊCH VỤ</span>
              </div>
            </div>
          )}

          {post.theme === 'gold' && (
            <div className="w-full h-full flex flex-col">
              <div className="w-full bg-amber-50 px-3.5 py-3 flex flex-col gap-1">
                <span className="text-poster-title font-black text-text leading-tight">
                  {post.posterTitle}
                </span>
                <span className="self-start bg-partner-gold text-white text-banner-title font-bold px-2 py-0.5 rounded shadow-xs">
                  {post.posterBadge}
                </span>
                <span className="text-label font-medium text-text-muted mt-0.5">
                  {post.posterHighlight}
                </span>
              </div>
              <div className="w-full flex-1 bg-gradient-to-b from-amber-600 to-yellow-900 p-4 flex flex-col items-center justify-center text-white">
                <span className="text-caption font-bold">{post.posterCalendar}</span>
                <span className="text-title font-black mt-1">LỜI 6.0%/NĂM</span>
              </div>
            </div>
          )}
        </div>

        {/* Thanh CTA xám: nằm giữa poster và hàng reaction, bo 12, cao ~44pt, chữ ~16 medium */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onPostClick?.(post);
          }}
          className="w-full mt-2.5 h-11 bg-slate-100 hover:bg-slate-200 transition-colors px-3.5 rounded-xl flex items-center justify-between text-text cursor-pointer shrink-0 border border-border/30"
        >
          <span className="text-title font-medium text-text truncate">{cleanCtaText}</span>
          <span className="text-subheading text-text-muted font-bold leading-none shrink-0" aria-hidden="true">›</span>
        </button>
      </div>

      {/* Hàng reaction và nút like/comment */}
      <div className="flex items-center justify-between pt-3 mt-2 border-t border-border/40">
        <div className="flex items-center gap-2">
          {/* Reaction icons stack */}
          <div className="flex items-center -space-x-1">
            <span className="w-4 h-4 rounded-full bg-brand text-brand-fg flex items-center justify-center text-micro">
              👍
            </span>
            <span className="w-4 h-4 rounded-full bg-danger text-white flex items-center justify-center text-micro">
              ❤️
            </span>
          </div>
          <span className="text-label text-text-muted font-medium">{likes}</span>

          <span className="text-text-subtle text-label">•</span>

          <div className="flex items-center gap-1 text-label text-text-muted">
            <IconSpeechBubble size={13} />
            <span>{post.commentsCount}</span>
          </div>
        </div>

        {/* Hai nút like/comment vuông bo 10 viền xám, ~36pt */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLike}
            aria-label="Thích bài viết"
            className={cn(
              'w-9 h-9 rounded-md border flex items-center justify-center transition-colors cursor-pointer',
              isLiked
                ? 'border-brand text-brand bg-brand-soft'
                : 'border-border text-text-muted hover:text-text hover:bg-slate-50'
            )}
          >
            <IconThumbUp size={16} />
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPostClick?.(post);
            }}
            aria-label="Bình luận bài viết"
            className="w-9 h-9 rounded-md border border-border text-text-muted hover:text-text hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <IconSpeechBubble size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default NewsPostCard;
