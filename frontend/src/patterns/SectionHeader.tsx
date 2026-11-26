import React from 'react';
import { cn } from '@/lib/utils';

export interface SectionHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  showChevron?: boolean;
  onTitleClick?: () => void;
  action?: 'all' | 'menu' | 'none' | React.ReactNode;
  actionLabel?: string;
  onActionClick?: () => void;
  className?: string;
}

/**
 * SectionHeader: Tiêu đề nhóm nội dung chuẩn MoMo
 * - Tiêu đề 18–20pt bold
 * - Nút "›" tròn xám nhạt
 * - Menu "…" phải HOẶC link "Xem tất cả"
 */
export function SectionHeader({
  title,
  subtitle,
  showChevron = true,
  onTitleClick,
  action = 'none',
  actionLabel = 'Xem tất cả',
  onActionClick,
  className,
}: SectionHeaderProps) {
  const isTitleInteractive = Boolean(onTitleClick);

  return (
    <div
      className={cn(
        'w-full flex items-center justify-between gap-3 select-none py-1',
        className
      )}
    >
      {/* Left Title & Chevron */}
      <div
        className={cn(
          'flex items-center gap-2 min-w-0 flex-1',
          isTitleInteractive && 'cursor-pointer group'
        )}
        onClick={onTitleClick}
        role={isTitleInteractive ? 'button' : undefined}
      >
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {typeof title === 'string' ? (
              <h2 className="text-subheading font-bold text-text tracking-tight group-hover:text-brand transition-colors">
                {title}
              </h2>
            ) : (
              title
            )}

            {showChevron && (
              <span
                className="w-5 h-5 rounded-full bg-border/60 text-text-muted flex items-center justify-center text-caption font-bold shrink-0 transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              >
                ›
              </span>
            )}
          </div>

          {subtitle && (
            <p className="text-caption text-text-muted mt-0.5 truncate">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {/* Right Action */}
      <div className="shrink-0 flex items-center">
        {action === 'all' && (
          <button
            type="button"
            onClick={onActionClick}
            className="text-caption font-semibold text-link hover:underline transition-all cursor-pointer py-1 px-1.5"
          >
            {actionLabel}
          </button>
        )}

        {action === 'menu' && (
          <button
            type="button"
            onClick={onActionClick}
            aria-label="Tùy chọn khác"
            className="w-7 h-7 rounded-full text-text-subtle hover:bg-black/5 active:bg-black/10 flex items-center justify-center transition-colors cursor-pointer"
          >
            <span className="text-subheading font-bold tracking-widest leading-none -mt-2">
              …
            </span>
          </button>
        )}

        {typeof action === 'object' && action}
      </div>
    </div>
  );
}
