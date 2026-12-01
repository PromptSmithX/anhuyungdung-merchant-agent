import { MessageSquare, Plus, X } from 'lucide-react';
import { formatDateTime, formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/Button';
import { EmptyState } from '@/ui/EmptyState';
import { ErrorState } from '@/ui/ErrorState';
import { Skeleton } from '@/ui/Skeleton';
import type { ConversationSummary } from '../hooks/useMoniChat';

export interface HistoryPanelProps {
  open: boolean;
  conversations: ConversationSummary[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onSelect: (conversationId: string) => void;
  onNewConversation: () => void;
  onClose: () => void;
  className?: string;
}

export function HistoryPanel({
  open,
  conversations,
  loading = false,
  error = null,
  onRetry,
  onSelect,
  onNewConversation,
  onClose,
  className,
}: HistoryPanelProps) {
  if (!open) return null;

  return (
    <div
      className={cn(
        'absolute inset-0 z-30 bg-surface flex flex-col overflow-hidden rounded-t-xl',
        className
      )}
      role="dialog"
      aria-modal="true"
      aria-label="Lịch sử trò chuyện"
    >
      <div className="shrink-0 px-4 py-3 border-b border-border flex items-center justify-between gap-2">
        <h2 className="text-title font-bold text-text">Lịch sử trò chuyện</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng lịch sử"
          className="w-8 h-8 rounded-full flex items-center justify-center text-text hover:bg-bg cursor-pointer"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      <div className="shrink-0 px-4 py-3 border-b border-border/60 bg-brand-soft/40">
        <Button
          type="button"
          variant="outline-brand"
          size="md"
          className="w-full gap-2"
          onClick={() => {
            onNewConversation();
            onClose();
          }}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
          <span>Cuộc trò chuyện mới</span>
        </Button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto px-4 py-3 flex flex-col gap-2">
        {loading ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} height={64} className="rounded-lg" />
            ))}
          </div>
        ) : error ? (
          <ErrorState title="Không tải được lịch sử" message={error} onRetry={onRetry} />
        ) : conversations.length === 0 ? (
          <EmptyState
            title="Chưa có cuộc trò chuyện"
            description="Các cuộc trò chuyện với Moni sẽ được lưu tại đây để anh/chị xem lại."
          />
        ) : (
          conversations.map((conv) => (
            <button
              key={conv.conversationId}
              type="button"
              onClick={() => {
                onSelect(conv.conversationId);
                onClose();
              }}
              className="w-full text-left p-3 rounded-lg bg-surface border border-border hover:border-brand-border hover:bg-brand-soft/40 transition-colors cursor-pointer flex items-start gap-3"
            >
              <span className="w-8 h-8 rounded-full bg-brand-soft text-brand flex items-center justify-center shrink-0 mt-0.5">
                <MessageSquare className="w-4 h-4" aria-hidden="true" />
              </span>
              <div className="flex-1 min-w-0 flex flex-col gap-0.5">
                <span className="text-body font-semibold text-text truncate">{conv.title}</span>
                <span className="text-caption text-text-muted tabular-nums">
                  {formatDateTime(conv.lastMessageAt)} · {formatNumber(conv.messageCount)} tin nhắn
                </span>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
