import { useState } from 'react';
import { Check, Info, Plus, Redo2, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { CommunityGroupInfo } from './data';
import { CommunityGroupBannerIllustration } from './CommunityIllustrations';

export interface CommunityGroupCardProps {
  group: CommunityGroupInfo;
  defaultJoined?: boolean;
  onJoinToggle?: (joined: boolean) => void;
  onDetailClick?: () => void;
  onShareClick?: () => void;
  onComposerSubmit?: (text: string) => void;
  className?: string;
}

/**
 * Thẻ thông tin nhóm Cộng đồng Kinh Doanh Hiệu Quả kèm nút Tham gia / Đã tham gia.
 */
export function CommunityGroupCard({
  group,
  defaultJoined = false,
  onJoinToggle,
  onDetailClick,
  onShareClick,
  onComposerSubmit,
  className,
}: CommunityGroupCardProps) {
  const [joined, setJoined] = useState(defaultJoined);
  const [draft, setDraft] = useState('');

  const handleToggleJoin = () => {
    setJoined((prev) => {
      const next = !prev;
      onJoinToggle?.(next);
      return next;
    });
  };

  return (
    <article
      className={cn(
        'shrink-0 bg-surface rounded-lg overflow-hidden shadow-card border border-border flex flex-col select-none',
        className
      )}
    >
      <div className="relative">
        <CommunityGroupBannerIllustration />
        <span className="absolute bottom-2 left-2 px-3 py-0.5 rounded-full bg-brand text-brand-fg text-caption font-semibold">
          {group.badgeLabel}
        </span>
      </div>

      <div className="p-4 flex flex-col gap-3">
        <div>
          <h2 className="text-title font-bold text-text">{group.name}</h2>
          <p className="text-caption text-text-muted tabular mt-0.5">{group.privacyLabel}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-pressed={joined}
            onClick={handleToggleJoin}
            className={cn(
              'flex-1 py-2 px-3 rounded-full text-body font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
              joined
                ? 'bg-brand-soft border border-brand text-brand'
                : 'bg-brand text-brand-fg border border-brand'
            )}
          >
            {joined ? (
              <Check className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Plus className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{joined ? 'Đã tham gia' : 'Tham gia'}</span>
          </button>

          <button
            type="button"
            onClick={onDetailClick}
            className="flex-1 py-2 px-3 rounded-full border border-border bg-surface text-text text-body font-semibold flex items-center justify-center gap-1.5 cursor-pointer hover:bg-bg"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
            <span>Chi tiết</span>
          </button>

          <button
            type="button"
            onClick={onShareClick}
            aria-label="Chia sẻ nhóm"
            className="w-9 h-9 rounded-full border border-border flex items-center justify-center text-text shrink-0 cursor-pointer hover:bg-bg"
          >
            <Redo2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const trimmed = draft.trim();
            if (!trimmed) return;
            onComposerSubmit?.(trimmed);
            setDraft('');
          }}
          className="flex items-center gap-2 pt-2 border-t border-border"
        >
          <div className="w-8 h-8 rounded-full bg-brand-soft text-brand flex items-center justify-center shrink-0">
            <User className="w-4 h-4" aria-hidden="true" />
          </div>
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Chia sẻ cảm nghĩ của bạn..."
            aria-label="Chia sẻ cảm nghĩ của bạn"
            className="flex-1 rounded-full bg-bg border border-border px-3 py-1.5 text-caption text-text placeholder:text-text-muted outline-none focus:border-brand"
          />
        </form>
      </div>
    </article>
  );
}

export default CommunityGroupCard;
