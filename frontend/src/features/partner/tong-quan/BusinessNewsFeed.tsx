import { cn } from '@/lib/utils';
import { NEWS_POSTS, type NewsPost } from './data';
import { NewsPostCard } from './NewsPostCard';

export interface BusinessNewsFeedProps {
  posts?: NewsPost[];
  onSeeMore?: () => void;
  onPostClick?: (post: NewsPost) => void;
  className?: string;
}

export function BusinessNewsFeed({
  posts = NEWS_POSTS,
  onSeeMore,
  onPostClick,
  className,
}: BusinessNewsFeedProps) {
  return (
    <div className={cn('w-full flex flex-col select-none', className)}>
      {/* Header: Tiêu đề ~20 bold + "Xem thêm" ~18 medium hồng */}
      <div className="flex items-center justify-between mb-1 px-1">
        <h3 className="text-heading font-bold text-text">Tin mới Nhà kinh doanh</h3>
        <button
          type="button"
          onClick={onSeeMore}
          className="text-subheading font-medium text-brand hover:opacity-80 cursor-pointer transition-opacity"
        >
          Xem thêm
        </button>
      </div>

      {/* Subtitle: 85.5k người đã theo dõi trang Đối tác MoMo */}
      <p className="text-label text-text-muted mb-3 px-1 leading-snug">
        <span className="font-bold text-partner-teal">85.5k người</span> đã theo dõi trang{' '}
        <span className="font-bold text-text">Đối tác MoMo</span>
      </p>

      {/* Carousel ngang bài đăng */}
      <div className="w-full flex gap-3 overflow-x-auto snap-x snap-mandatory scrollbar-none pb-2 -mx-4 px-4 scroll-px-4">
        {posts.map((post) => (
          <NewsPostCard key={post.id} post={post} onPostClick={onPostClick} />
        ))}
      </div>
    </div>
  );
}

export default BusinessNewsFeed;
