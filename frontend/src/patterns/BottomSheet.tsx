import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { cn } from '@/lib/utils';
import { useFrameContainer } from './frameContext';

export interface BottomSheetProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  showCloseButton?: boolean;
  className?: string;
  contentClassName?: string;
}

/**
 * BottomSheet: Hộp thoại trượt từ dưới lên dựa trên Radix Dialog
 * - Bo góc trên 16pt (`rounded-t-lg`)
 * - Tay nắm kéo ở đỉnh (`handle bar`)
 * - Tiêu đề 18pt bold (`text-subheading`) + nút đóng (✕)
 * - Vùng nội dung cuộn tự do
 */
export function BottomSheet({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  children,
  footer,
  showCloseButton = true,
  className,
  contentClassName,
}: BottomSheetProps) {
  const container = useFrameContainer();
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {trigger && <Dialog.Trigger asChild>{trigger}</Dialog.Trigger>}

      <Dialog.Portal container={container}>
        {/* Backdrop overlay */}
        <Dialog.Overlay className="absolute inset-0 z-50 bg-black/45 backdrop-blur-xs transition-opacity duration-200 animate-in fade-in" />

        {/* Sliding sheet content */}
        <Dialog.Content
          className={cn(
            'absolute bottom-0 left-0 right-0 z-50 w-full',
            'bg-surface rounded-t-lg border-t border-border shadow-sheet pb-safe outline-none',
            'flex flex-col max-h-sheet transition-transform duration-200 animate-in slide-in-from-bottom',
            className
          )}
        >
          {/* Top drag handle */}
          <div className="w-full flex justify-center pt-3 pb-1 shrink-0" aria-hidden="true">
            <span className="w-10 h-1.5 rounded-full bg-border" />
          </div>

          {/* Header */}
          {(title || showCloseButton) && (
            <div className="px-4 py-3 flex items-center justify-between border-b border-border/50 shrink-0 select-none">
              <div className="flex flex-col min-w-0 pr-2">
                {title && (
                  <Dialog.Title className="text-subheading font-bold text-text truncate">
                    {title}
                  </Dialog.Title>
                )}
                {description && (
                  <Dialog.Description className="text-caption text-text-muted mt-0.5 truncate">
                    {description}
                  </Dialog.Description>
                )}
              </div>

              {showCloseButton && (
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Đóng"
                    className="w-8 h-8 rounded-full bg-border/40 hover:bg-border text-text-muted hover:text-text flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <svg
                      className="w-4 h-4 fill-none stroke-current"
                      viewBox="0 0 24 24"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </Dialog.Close>
              )}
            </div>
          )}

          {/* Scrollable sheet body */}
          <div className={cn('p-4 overflow-y-auto flex-1', contentClassName)}>
            {children}
          </div>

          {/* Optional footer */}
          {footer && (
            <div className="p-4 border-t border-border/50 bg-black/[0.01] shrink-0">
              {footer}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
