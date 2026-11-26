import { cn } from '@/lib/utils';

export interface FeedbackBannerProps {
  onFeedbackClick?: () => void;
  className?: string;
}

/**
 * FeedbackBanner: Dòng "Giúp MoMo cải thiện… Góp ý ngay." ở cuối trang chủ
 * "Giúp MoMo cải thiện nội dung phù hợp với bạn. Góp ý ngay." — "Góp ý ngay." màu LINK XANH (token link), chữ xám.
 */
export function FeedbackBanner({ onFeedbackClick, className }: FeedbackBannerProps) {
  return (
    <div
      className={cn(
        'w-full py-4 text-center text-caption text-text-muted select-none flex items-center justify-center gap-1',
        className
      )}
    >
      <span>Giúp MoMo cải thiện nội dung phù hợp với bạn.</span>
      <button
        type="button"
        onClick={onFeedbackClick}
        className="font-semibold text-link hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-link rounded-xs"
      >
        Góp ý ngay.
      </button>
    </div>
  );
}

export default FeedbackBanner;
