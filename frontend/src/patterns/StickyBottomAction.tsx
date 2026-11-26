import React from 'react';
import { cn } from '@/lib/utils';
import { Button, type ButtonProps } from '@/ui/Button';

export interface StickyBottomActionProps {
  children?: React.ReactNode;
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: ButtonProps['variant'];
  secondaryAction?: React.ReactNode;
  disclaimer?: React.ReactNode;
  className?: string;
}

/**
 * StickyBottomAction: Thanh hành động cố định chân màn hình chuẩn MoMo (nap_rut/1,2,3)
 * - Nền trắng đổ bóng mảnh (`shadow-sheet`), viền trên mảnh (`border-t border-border`)
 * - Chứa Button full-width (size="lg", bo góc chuẩn)
 * - Hỗ trợ safe-area bottom (`pb-safe`)
 * - Có trạng thái disabled, loading, secondary action hoặc disclaimer
 */
export function StickyBottomAction({
  children,
  label = 'Tiếp tục',
  onClick,
  disabled = false,
  loading = false,
  variant = 'primary',
  secondaryAction,
  disclaimer,
  className,
}: StickyBottomActionProps) {
  return (
    <footer
      className={cn(
        'sticky bottom-0 left-0 right-0 z-40 w-full',
        'bg-surface border-t border-border px-3 pt-2 pb-safe select-none',
        className
      )}
    >
      <div className="w-full max-w-mobile mx-auto flex flex-col gap-2.5">
        {disclaimer && (
          <div className="text-caption text-text-muted text-center leading-tight">
            {disclaimer}
          </div>
        )}

        {children || (
          <div className="w-full flex flex-col gap-2">
            <Button
              variant={variant}
              size="lg"
              disabled={disabled}
              loading={loading}
              onClick={onClick}
              className="w-full font-bold"
            >
              {label}
            </Button>

            {secondaryAction && (
              <div className="w-full flex justify-center">{secondaryAction}</div>
            )}
          </div>
        )}
      </div>
    </footer>
  );
}
