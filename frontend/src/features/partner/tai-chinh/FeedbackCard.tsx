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
    <section
      className={cn(
        'w-full bg-surface rounded-lg border border-border shadow-card p-3 flex items-center justify-between gap-2 select-none',
        className
      )}
    >
      <span className="text-caption font-medium text-text flex-1 leading-snug">
        Bạn có hài lòng với các nội dung trên không?
      </span>

      <div className="shrink-0 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => handleClick('up')}
          aria-label="Hài lòng"
          aria-pressed={selected === 'up'}
          className={cn(
            'w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer',
            selected === 'up'
              ? 'border-brand bg-brand-soft text-brand'
              : 'border-border text-text-muted hover:text-text'
          )}
        >
          <FinanceThumbsUpIcon size={16} />
        </button>

        <button
          type="button"
          onClick={() => handleClick('down')}
          aria-label="Chưa hài lòng"
          aria-pressed={selected === 'down'}
          className={cn(
            'w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer',
            selected === 'down'
              ? 'border-brand bg-brand-soft text-brand'
              : 'border-border text-text-muted hover:text-text'
          )}
        >
          <FinanceThumbsDownIcon size={16} />
        </button>
      </div>
    </section>
  );
}

export default FeedbackCard;
