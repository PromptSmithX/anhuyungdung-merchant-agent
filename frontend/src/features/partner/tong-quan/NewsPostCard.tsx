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

  const handleLike = () => {
    setIsLiked((prev) => {
      const next = !prev;
      setLikes((c) => (next ? c + 1 : c - 1));
      return next;
    });
  };

  return (
    <div
      style={{ width: '74%', flexShrink: 0 }}
      className={cn(
        'snap-start bg-surface border border-border rounded-2xl p-3.5 shadow-card flex flex-col justify-between select-none',
        className
      )}
    >
      <div>
        {/* Header: avatar tròn + Đối tác MoMo + verified tick + thời gian */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-brand-surface border border-brand-border/30 flex items-center justify-center shrink-0">
            <IconStorePink size={18} />
          </div>

          <div className="flex flex-col min-w-0 flex-1">
            <div className="flex items-center gap-1">
              <span className="text-caption font-bold text-text truncate">
                {post.author}
              </span>
              <IconVerifiedPink size={12} className="shrink-0" />
            </div>
            <div className="flex items-center gap-1 text-micro text-text-subtle">
              <span>{post.timeAgo}</span>
              <span>•</span>
              <IconGlobe size={10} className="shrink-0" />
            </div>
          </div>
        </div>

        {/* Nội dung 2 dòng ellipsis */}
        <p className="text-caption font-medium text-text line-clamp-2 mt-2 leading-snug">
          {post.content}
        </p>

        {/* Khối poster vuông vẽ bằng CSS/SVG */}
        <div className="w-full mt-2.5 rounded-xl overflow-hidden border border-border/60 flex flex-col">
          {post.theme === 'red' && (
            <div className="w-full flex flex-col">
              {/* Nửa trên poster: hồng nhạt có sọc caro */}
              <div
                className="w-full bg-brand-surface/70 p-3 flex flex-col gap-1 relative overflow-hidden"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(45deg, var(--color-brand-surface) 0, var(--color-brand-surface) 2px, transparent 0, transparent 8px)',
                }}
              >
                <span className="text-subheading font-black text-text leading-tight">
                  {post.posterTitle}
                </span>
                <span className="self-start bg-partner-red text-white text-micro font-bold px-2 py-0.5 rounded shadow-xs">
                  {post.posterBadge}
                </span>
                <span className="text-micro font-medium text-text-muted mt-0.5">
                  {post.posterHighlight}
                </span>
              </div>

              {/* Nửa dưới: Khối lịch để bàn đỏ 3D */}
              <div className="w-full bg-gradient-to-b from-rose-900 to-red-950 p-3 flex flex-col items-center justify-center relative">
                {/* Lịch đỏ nổi bật */}
                <div className="w-4/5 bg-partner-red rounded-t-lg p-2.5 text-white flex flex-col items-center shadow-lg relative">
                  {/* Vòng khoen xoắn lò xo đỉnh lịch */}
                  <div className="absolute -top-1.5 inset-x-0 flex justify-around px-4">
                    <span className="w-1.5 h-3 bg-white rounded-full shadow-xs" />
                    <span className="w-1.5 h-3 bg-white rounded-full shadow-xs" />
                    <span className="w-1.5 h-3 bg-white rounded-full shadow-xs" />
                    <span className="w-1.5 h-3 bg-white rounded-full shadow-xs" />
                  </div>
                  <span className="text-micro font-bold tracking-wider opacity-90 mt-1">
                    {post.posterCalendar}
                  </span>
                  <div className="flex items-center gap-1 my-1">
                    <span className="text-display font-black leading-none">50</span>
                    <span className="text-subheading font-black leading-none">%</span>
                  </div>
                </div>
                {/* Logo MoMo góc đáy trái */}
                <div className="self-start text-white/90 text-micro font-black tracking-tight mt-1 ml-1">
                  momo
                </div>
              </div>
            </div>
          )}

          {post.theme === 'blue' && (
            <div className="w-full flex flex-col">
              <div className="w-full bg-sky-50 p-3 flex flex-col gap-1">
                <span className="text-subheading font-black text-text leading-tight">
                  {post.posterTitle}
                </span>
                <span className="self-start bg-partner-link-blue text-white text-micro font-bold px-2 py-0.5 rounded shadow-xs">
                  {post.posterBadge}
                </span>
                <span className="text-micro font-medium text-text-muted mt-0.5">
                  {post.posterHighlight}
                </span>
              </div>
              <div className="w-full bg-gradient-to-b from-blue-600 to-indigo-900 p-4 flex flex-col items-center justify-center text-white">
                <span className="text-micro font-bold">{post.posterCalendar}</span>
                <span className="text-heading font-black mt-1">MIỄN PHÍ DỊCH VỤ</span>
              </div>
            </div>
          )}

          {post.theme === 'gold' && (
            <div className="w-full flex flex-col">
              <div className="w-full bg-amber-50 p-3 flex flex-col gap-1">
                <span className="text-subheading font-black text-text leading-tight">
                  {post.posterTitle}
                </span>
                <span className="self-start bg-partner-gold text-white text-micro font-bold px-2 py-0.5 rounded shadow-xs">
                  {post.posterBadge}
                </span>
                <span className="text-micro font-medium text-text-muted mt-0.5">
                  {post.posterHighlight}
                </span>
              </div>
              <div className="w-full bg-gradient-to-b from-amber-600 to-yellow-900 p-4 flex flex-col items-center justify-center text-white">
                <span className="text-micro font-bold">{post.posterCalendar}</span>
                <span className="text-heading font-black mt-1">LỜI 6.0%/NĂM</span>
              </div>
            </div>
          )}

          {/* Thanh CTA xám */}
          <button
            type="button"
            onClick={() => onPostClick?.(post)}
            className="w-full bg-slate-100 hover:bg-slate-200 transition-colors py-2 px-3 flex items-center justify-between text-caption font-bold text-text cursor-pointer"
          >
            <span>{post.ctaText}</span>
          </button>
        </div>
      </div>

      {/* Hàng reaction và nút like/comment */}
      <div className="flex items-center justify-between pt-3 mt-2 border-t border-border/40">
        <div className="flex items-center gap-2">
          {/* Reaction icons stack */}
          <div className="flex items-center -space-x-1">
            <span className="w-4 h-4 rounded-full bg-brand text-white flex items-center justify-center text-micro">
              👍
            </span>
            <span className="w-4 h-4 rounded-full bg-danger text-white flex items-center justify-center text-micro">
              ❤️
            </span>
          </div>
          <span className="text-caption text-text-muted font-medium">{likes}</span>

          <span className="text-text-subtle text-caption">•</span>

          <div className="flex items-center gap-1 text-caption text-text-muted">
            <IconSpeechBubble size={12} />
            <span>{post.commentsCount}</span>
          </div>
        </div>

        {/* 2 nút vuông viền: Like, Comment */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleLike}
            aria-label="Thích bài viết"
            className={cn(
              'w-7 h-7 rounded-lg border flex items-center justify-center transition-colors cursor-pointer',
              isLiked
                ? 'border-brand text-brand bg-brand-soft'
                : 'border-border text-text-muted hover:text-text hover:bg-slate-50'
            )}
          >
            <IconThumbUp size={13} />
          </button>

          <button
            type="button"
            onClick={() => onPostClick?.(post)}
            aria-label="Bình luận bài viết"
            className="w-7 h-7 rounded-lg border border-border text-text-muted hover:text-text hover:bg-slate-50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <IconSpeechBubble size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default NewsPostCard;
