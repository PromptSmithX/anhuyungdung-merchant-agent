import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
  FinanceThumbsUpIcon,
  FinanceThumbsDownIcon,
} from '@/ui/icons/partner/FinanceIcons';

export interface FeedbackCardProps {
  onFeedback?: (type: 'up' | 'down') => void;
  className?: string;
}

export function FeedbackCard({ onFeedback, className }: FeedbackCardProps) {
  const [selected, setSelected] = useState<'up' | 'down' | null>(null);

  const handleClick = (type: 'up' | 'down') => {
    setSelected(type);
    onFeedback?.(type);
  };

  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl border border-border shadow-card p-3.5 flex items-center justify-between gap-3 select-none',
        className
      )}
    >
      <span
        className="font-normal text-text flex-1 leading-snug"
        style={{ fontSize: 17 }}
      >
        Bạn có hài lòng với các nội dung trên không?
      </span>

      {/* Capsule bo tròn nhỏ gọn chứa nút Like / Dislike, viền nhạt */}
      <div className="shrink-0 flex items-center border border-border/60 rounded-full divide-x divide-border/60 bg-surface h-8">
        <button
          type="button"
          onClick={() => handleClick('up')}
          aria-label="Hài lòng"
          className={cn(
            'px-2.5 h-full flex items-center justify-center transition-colors cursor-pointer rounded-l-full active:scale-95',
            selected === 'up'
              ? 'text-brand'
              : 'text-text-muted hover:text-text'
          )}
        >
          <FinanceThumbsUpIcon size={16} />
        </button>

        <button
          type="button"
          onClick={() => handleClick('down')}
          aria-label="Chưa hài lòng"
          className={cn(
            'px-2.5 h-full flex items-center justify-center transition-colors cursor-pointer rounded-r-full active:scale-95',
            selected === 'down'
              ? 'text-brand'
              : 'text-text-muted hover:text-text'
          )}
        >
          <FinanceThumbsDownIcon size={16} />
        </button>
      </div>
    </div>
  );
}

export default FeedbackCard;
