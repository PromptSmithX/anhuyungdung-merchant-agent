import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/ui/Button';
import type { ChatItem } from '../hooks/useChatStream';
import { ChatBubble } from './ChatBubble';
import { ToolCallIndicator } from './ToolCallIndicator';
import { ToolResultSlot } from './ToolResultSlot';
import { MarkdownText } from './MarkdownText';

export interface MessageListProps {
  items: ChatItem[];
  onRetry?: () => void;
  thinking?: boolean;
  className?: string;
}

export function MessageList({ items, onRetry, thinking, className }: MessageListProps) {
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end', behavior: 'smooth' });
  }, [items, thinking]);

  return (
    <div className={cn('flex flex-col gap-3 px-4 py-4', className)} aria-live="polite">
      {items.map((it) => {
        switch (it.kind) {
          case 'user':
            return (
              <ChatBubble key={it.id} role="user">
                {it.text}
              </ChatBubble>
            );
          case 'agent':
            return (
              <ChatBubble key={it.id} role="agent" streaming={it.streaming}>
                <MarkdownText content={it.text} />
              </ChatBubble>
            );
          case 'tool':
            return it.status === 'running' ? (
              <ToolCallIndicator key={it.id} name={it.name} status="running" />
            ) : (
              <div key={it.id} className="flex flex-col gap-2">
                <ToolCallIndicator name={it.name} status="done" />
                <ToolResultSlot name={it.name} data={it.data} compact />
              </div>
            );
          case 'error':
            return (
              <ChatBubble key={it.id} role="agent">
                <span className="text-danger font-medium">{it.message}</span>
                {onRetry && (
                  <div className="mt-2">
                    <Button variant="secondary" size="sm" onClick={onRetry}>
                      Thử lại
                    </Button>
                  </div>
                )}
              </ChatBubble>
            );
        }
      })}
      {thinking && (
        <ChatBubble role="agent">
          <span className="inline-flex gap-1 items-center h-5" aria-label="Đang suy nghĩ">
            <span className="w-1.5 h-1.5 rounded-full bg-text-muted animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-text-muted animate-pulse" />
            <span className="w-1.5 h-1.5 rounded-full bg-text-muted animate-pulse" />
          </span>
        </ChatBubble>
      )}
      <div ref={endRef} />
    </div>
  );
}
