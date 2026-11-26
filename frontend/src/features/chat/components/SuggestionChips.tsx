import { Chip } from '@/ui/Chip';
import { cn } from '@/lib/utils';
import { DEFAULT_SUGGESTIONS } from '../constants';

export { DEFAULT_SUGGESTIONS };

export interface SuggestionChipsProps {
  suggestions?: readonly string[] | string[];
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
            className="bg-surface border-brand-border/60 hover:border-brand text-text whitespace-nowrap shadow-xs active:bg-brand-soft"
          >
            {s}
          </Chip>
        </span>
      ))}
    </div>
  );
}
