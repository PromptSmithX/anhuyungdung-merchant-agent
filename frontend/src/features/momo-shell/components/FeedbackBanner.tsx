import { cn } from '@/lib/utils';

export interface FeedbackBannerProps {
  onFeedbackClick?: () => void;
  className?: string;
}

/**
 * FeedbackBanner: Dòng "Giúp MoMo cải thiện… Góp ý ngay." ở cuối trang chủ
 */
export function FeedbackBanner({ onFeedbackClick, className }: FeedbackBannerProps) {
  return (
    <div
      className={cn(
        'w-full py-4 text-center text-caption text-text-muted select-none flex items-center justify-center gap-1',
        className
      )}
    >
      <span>Giúp MoMo cải thiện trải nghiệm tốt hơn.</span>
      <button
        type="button"
        onClick={onFeedbackClick}
        className="font-bold text-brand hover:underline cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand rounded-xs"
      >
        Góp ý ngay.
      </button>
    </div>
  );
}

export default FeedbackBanner;
