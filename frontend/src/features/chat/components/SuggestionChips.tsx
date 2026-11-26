import { Chip } from '@/ui/Chip';
import { cn } from '@/lib/utils';

export const DEFAULT_SUGGESTIONS = [
  'Khách nào sắp rời bỏ?',
  'Có nên giảm giá 15%?',
  'Doanh thu tuần này?',
  'Dự báo tuần sau?',
  'Có gì bất thường không?',
];

export interface SuggestionChipsProps {
  suggestions?: string[];
  onSelect?: (text: string) => void;
  disabled?: boolean;
  className?: string;
}

export function SuggestionChips({
  suggestions = DEFAULT_SUGGESTIONS,
  onSelect,
  disabled,
  className,
}: SuggestionChipsProps) {
  return (
    <div
      className={cn('flex gap-2 overflow-x-auto px-4 py-2 no-scrollbar', className)}
      role="list"
      aria-label="Gợi ý câu hỏi"
    >
      {suggestions.map((s) => (
        <span key={s} role="listitem" className="shrink-0">
          <Chip
            variant="neutral"
            disabled={disabled}
            onClick={() => onSelect?.(s)}
            className="bg-surface border-brand-border/60 text-text whitespace-nowrap"
          >
            {s}
          </Chip>
        </span>
      ))}
    </div>
  );
}
