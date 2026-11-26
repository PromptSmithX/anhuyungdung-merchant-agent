import React from 'react';
import { cn } from '@/lib/utils';

export interface SectionCardProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

/**
 * SectionCard: Card trắng bo 16pt (rounded-lg), padding 16pt (p-4)
 * Bọc một nhóm tính năng (SectionHeader + nội dung carousel / danh sách / biểu đồ)
 * Đổ bóng card chuẩn: shadow-card, viền subtle border-border/50
 */
export function SectionCard({
  header,
  footer,
  padding = 'md',
  className,
  children,
  ...props
}: SectionCardProps) {
  const paddings = {
    none: 'p-0',
    sm: 'p-3',
    md: 'p-4',
    lg: 'p-6',
  };

  return (
    <section
      className={cn(
        'w-full bg-surface rounded-lg border border-border/60 shadow-card text-text overflow-hidden transition-all',
        className
      )}
      {...props}
    >
      {header && (
        <div className="px-4 pt-4 pb-2 border-b border-border/30">
          {header}
        </div>
      )}

      <div className={paddings[padding]}>{children}</div>

      {footer && (
        <div className="px-4 py-3 bg-black/[0.02] border-t border-border/30">
          {footer}
        </div>
      )}
    </section>
  );
}
