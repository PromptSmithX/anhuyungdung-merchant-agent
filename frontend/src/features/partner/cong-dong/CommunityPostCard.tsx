import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BadgeCheck,
  ChevronRight,
  MessageSquare,
  MoreHorizontal,
  Redo2,
  Store,
  ThumbsUp,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CommunityPost } from './data';
import { CommunityEInvoiceIllustration } from './CommunityIllustrations';

export interface CommunityPostCardProps {
  post: CommunityPost;
  onCommentClick?: (post: CommunityPost) => void;
  onShareClick?: (post: CommunityPost) => void;
  className?: string;
}

/**
 * Thẻ bài viết trong Cộng đồng Đối tác MoMo.
 */
export function CommunityPostCard({
  post,
  onCommentClick,
  onShareClick,
  className,
}: CommunityPostCardProps) {
  const [liked, setLiked] = useState(false);
  const displayLikes = liked ? post.likesCount + 1 : post.likesCount;

  return (
    <article
      className={cn(
        'shrink-0 bg-surface rounded-lg p-4 shadow-card border border-border flex flex-col gap-3 select-none',
        className
      )}
    >
      {/* Header tác giả */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {post.verified ? (
            <div className="w-10 h-10 rounded-full bg-brand-soft flex items-center justify-center text-brand border border-border shrink-0">
              <Store className="w-5 h-5" aria-hidden="true" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-full bg-partner-link-blue/10 text-partner-link-blue text-body font-bold flex items-center justify-center shrink-0">
              {post.initials ?? post.author.slice(0, 2).toUpperCase()}
            </div>
          )}

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1 min-w-0">
              <span className="text-body font-semibold text-text truncate">{post.author}</span>
              {post.verified && (
                <BadgeCheck className="w-4 h-4 text-brand shrink-0" aria-hidden="true" />
              )}
            </div>
            <span className="text-caption text-text-muted tabular">{post.timeLabel}</span>
          </div>
        </div>

        <MoreHorizontal className="w-5 h-5 text-text-muted shrink-0" aria-hidden="true" />
      </div>

      {/* Nội dung */}
      <p className="text-body text-text leading-snug">{post.content}</p>

      {/* Ảnh minh họa + CTA liên kết Sổ thu chi */}
      {post.illustration === 'einvoice' && (
        <div className="rounded-md overflow-hidden border border-border">
          <CommunityEInvoiceIllustration />
          {post.ctaTo && post.ctaLabel && (
            <Link
              to={post.ctaTo}
              className="px-3 py-2.5 bg-bg flex items-center justify-between gap-2 hover:bg-border/30 transition-colors"
            >
              <span className="text-body font-semibold text-text">{post.ctaLabel}</span>
              <ChevronRight className="w-4 h-4 text-text shrink-0" aria-hidden="true" />
            </Link>
          )}
        </div>
      )}

      {/* Thanh tương tác */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <button
          type="button"
          aria-pressed={liked}
          onClick={() => setLiked((prev) => !prev)}
          className={cn(
            'inline-flex items-center gap-1.5 text-caption font-semibold transition-colors cursor-pointer',
            liked ? 'text-brand' : 'text-text-muted hover:text-text'
          )}
        >
          <ThumbsUp className="w-4 h-4" aria-hidden="true" />
          <span className="tabular">Thích ({displayLikes})</span>
        </button>

        <button
          type="button"
          onClick={() => onCommentClick?.(post)}
          className="inline-flex items-center gap-1.5 text-caption font-semibold text-text-muted hover:text-text cursor-pointer"
        >
          <MessageSquare className="w-4 h-4" aria-hidden="true" />
          <span className="tabular">{post.commentsCount} bình luận</span>
        </button>

        <button
          type="button"
          onClick={() => onShareClick?.(post)}
          className="inline-flex items-center gap-1.5 text-caption font-semibold text-text-muted hover:text-text cursor-pointer"
        >
          <Redo2 className="w-4 h-4" aria-hidden="true" />
          <span>Chia sẻ</span>
        </button>
      </div>
    </article>
  );
}

export default CommunityPostCard;
