import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { AgentAvatar } from './AgentAvatar';

export interface ChatBubbleProps {
  role: 'user' | 'agent';
  variant?: 'default' | 'moni';
  children: ReactNode;
  streaming?: boolean;
  className?: string;
}

export function ChatBubble({
  role,
  variant = 'default',
  children,
  streaming = false,
  className,
}: ChatBubbleProps) {
  if (role === 'user') {
    if (variant === 'moni') {
      return (
        <div className={cn('flex justify-end pl-12', className)}>
          <div className="bg-bg text-text border border-border rounded-xl rounded-tr-sm px-4 py-2.5 text-body leading-relaxed whitespace-pre-wrap break-words">
            {children}
          </div>
        </div>
      );
    }

    return (
      <div className={cn('flex justify-end pl-12', className)}>
        <div className="bg-brand text-brand-fg rounded-lg rounded-br-sm px-4 py-2.5 text-body leading-relaxed shadow-xs whitespace-pre-wrap break-words">
          {children}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex items-end gap-2 pr-10', className)}>
      <AgentAvatar variant={variant} />
      <div className="bg-surface text-text border border-border/60 rounded-lg rounded-bl-sm px-4 py-2.5 text-body leading-relaxed shadow-xs whitespace-pre-wrap break-words min-w-0">
        {children}
        {streaming && (
          <span
            aria-label="Đang trả lời"
            className="inline-block align-middle w-1.5 h-3.5 ml-0.5 bg-brand rounded-xs animate-pulse"
          />
        )}
      </div>
    </div>
  );
}
