import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { ActionCapsule } from '@/patterns/ActionCapsule';
import { IconArrowBack } from '@/ui/icons';

export type PartnerHeaderGradient =
  | 'overview'
  | 'blue'
  | 'pink'
  | 'orange'
  | 'purple'
  | 'peach'
  | 'none';

export interface PartnerHeaderProps {
  mode: 'title' | 'merchant';
  title?: React.ReactNode;
  merchant?: {
    name: string;
    role?: string;
  };
  gradient?: PartnerHeaderGradient;
  onBack?: () => void;
  onHome?: () => void;
  onSupport?: () => void;
  extraActions?: React.ReactNode;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
  children?: React.ReactNode;
  statusBar?: boolean;
  className?: string;
}

const GRADIENT_CLASS_MAP: Record<PartnerHeaderGradient, string> = {
  overview: 'bg-header-partner-overview',
  blue: 'bg-header-partner-blue',
  pink: 'bg-header-partner-pink',
  orange: 'bg-header-partner-orange',
  purple: 'bg-header-partner-purple',
  peach: 'bg-header-partner-peach',
  none: 'bg-transparent',
};

/**
 * Avatar vẽ giỏ hàng nhiều màu sắc trên nền hồng nhạt với chấm online góc dưới phải.
 */
function ShoppingCartAvatar() {
  return (
    <div className="relative w-11 h-11 rounded-full bg-brand-surface flex items-center justify-center shrink-0 select-none">
      <svg viewBox="0 0 32 32" className="w-7 h-7" fill="none" aria-hidden="true">
        {/* Khung xe */}
        <path
          d="M5 8h4l2.5 12h13l3-9H10"
          stroke="var(--color-brand-strong)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Thùng hàng màu cam */}
        <path d="M11.5 11h13l-1.5 6.5h-10z" fill="var(--color-accent)" opacity="0.85" />
        {/* Sọc trang trí */}
        <path d="M12 14h11" stroke="var(--color-surface)" strokeWidth="1" strokeLinecap="round" />
        {/* Bánh xe hồng brand */}
        <circle cx="13.5" cy="23.5" r="2" fill="var(--color-brand)" />
        <circle cx="22.5" cy="23.5" r="2" fill="var(--color-brand)" />
      </svg>
      {/* Chấm tròn trạng thái online xanh lá */}
      <span
        className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-success ring-2 ring-surface"
        aria-hidden="true"
      />
    </div>
  );
}

/**
 * PartnerHeader: Header dùng chung cho các màn hình thuộc miniapp "Đối tác MoMo".
 * Hỗ trợ 2 chế độ:
 * - 'merchant': Avatar xe hàng + Tên chủ + Vai trò + ActionCapsule.
 * - 'title': Tiêu đề màn hình + ActionCapsule.
 * Chuyển sang nền trắng đặc khi người dùng cuộn nội dung.
 */
export function PartnerHeader({
  mode,
  title,
  merchant,
  gradient = 'overview',
  onBack,
  onHome,
  onSupport,
  extraActions,
  scrollContainerRef,
  children,
  statusBar = true,
  className,
}: PartnerHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = (target: HTMLElement | Window) => {
      const top = 'scrollY' in target ? target.scrollY : target.scrollTop;
      setIsScrolled(top > 20);
    };

    if (scrollContainerRef && scrollContainerRef.current) {
      const el = scrollContainerRef.current;
      const onElScroll = () => handleScroll(el);
      el.addEventListener('scroll', onElScroll, { passive: true });
      return () => el.removeEventListener('scroll', onElScroll);
    } else {
      const onWinScroll = () => handleScroll(window);
      window.addEventListener('scroll', onWinScroll, { passive: true });
      return () => window.removeEventListener('scroll', onWinScroll);
    }
  }, [scrollContainerRef]);

  const bgClass = isScrolled ? 'bg-surface shadow-xs' : 'bg-transparent';

  return (
    <>
      {/* Lớp gradient nằm sau nội dung, cuộn theo trang và tan dần về màu nền */}
      <div
        aria-hidden="true"
        data-testid="partner-header-gradient"
        className={cn(
          'pointer-events-none absolute inset-x-0 top-0 h-60 -z-10 transition-opacity duration-300',
          GRADIENT_CLASS_MAP[gradient]
        )}
      />
    <header
      className={cn(
        'sticky top-0 z-30 w-full select-none transition-colors duration-150',
        statusBar ? 'pt-11' : 'pt-3',
        bgClass,
        className
      )}
    >
      <div className="w-full px-4 pb-3 flex items-center gap-2.5">
        {/* Nút quay lại tròn có viền mờ */}
        <button
          type="button"
          onClick={onBack}
          aria-label="Quay lại"
          className="w-7 h-7 rounded-full bg-surface/80 border border-border flex items-center justify-center text-text cursor-pointer shrink-0 transition-transform active:scale-95"
        >
          <IconArrowBack size={18} />
        </button>

        {/* Nội dung trung tâm tuỳ theo mode */}
        {mode === 'merchant' ? (
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <ShoppingCartAvatar />
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-title font-bold text-text uppercase leading-snug truncate">
                {merchant?.name ?? 'ĐỐI TÁC MOMO'}
              </span>
              <span className="text-caption text-text-muted leading-tight truncate">
                {merchant?.role ?? 'Chủ cửa hàng'}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex-1 min-w-0 text-left">
            {typeof title === 'string' ? (
              <h1 className="text-subheading font-bold text-text truncate leading-7">{title}</h1>
            ) : (
              title
            )}
          </div>
        )}

        {/* ActionCapsule bên phải: extraActions + headset | home */}
        <div className="shrink-0 flex items-center gap-1.5">
          {extraActions}
          <ActionCapsule
            tone={isScrolled ? 'plain' : 'glass'}
            className={cn('border border-border/50', isScrolled && 'border-transparent')}
            onSupportClick={onSupport}
            onHomeClick={onHome}
          />
        </div>
      </div>

    </header>
      {/* Slot nằm trong vùng gradient nhưng cuộn đi (ví dụ: lời chào của màn Tài chính) */}
      {children && <div className="w-full">{children}</div>}
    </>
  );
}

export default PartnerHeader;
