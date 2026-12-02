import { Hash } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CommunityTopic } from './data';

export interface CommunityTopicsListProps {
  topics: CommunityTopic[];
  onTopicClick?: (topic: CommunityTopic) => void;
  className?: string;
}

/**
 * Danh sách "Chủ đề nổi bật" cuộn ngang trong màn Cộng đồng.
 */
export function CommunityTopicsList({
  topics,
  onTopicClick,
  className,
}: CommunityTopicsListProps) {
  return (
    <section className={cn('shrink-0 flex flex-col gap-2 select-none', className)}>
      <div className="flex items-center gap-1.5">
        <Hash className="w-4 h-4 text-partner-link-blue shrink-0" aria-hidden="true" />
        <h2 className="text-title font-bold text-text">Chủ đề nổi bật</h2>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-0.5">
        {topics.map((topic) => (
          <button
            key={topic.id}
            type="button"
            onClick={() => onTopicClick?.(topic)}
            className="px-3 py-2 rounded-md bg-surface border border-border shrink-0 flex flex-col text-left hover:border-brand-border/60 transition-colors cursor-pointer"
          >
            <span className="text-body font-semibold text-text whitespace-nowrap">
              {topic.title}
            </span>
            <span className="text-caption text-text-muted tabular whitespace-nowrap">
              {topic.postCountLabel}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}

export default CommunityTopicsList;
