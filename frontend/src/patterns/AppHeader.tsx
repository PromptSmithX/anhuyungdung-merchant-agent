import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { IconButton } from '@/ui/IconButton';
import { SearchPill } from '@/ui/SearchPill';
import {
  IconSearchSparkle,
  IconBell,
  IconChatDots,
  IconArrowBack,
  IconHeaderHome,
} from '@/ui/icons';
import { ActionCapsule } from './ActionCapsule';

export interface AppHeaderProps {
  variant?: 'home' | 'sub' | 'plain' | 'splash';
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  searchPlaceholder?: string;
  searchValue?: string;
  onSearchChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSearchClick?: () => void;
  bellBadge?: number;
  onBellClick?: () => void;
  onChatClick?: () => void;
  onBack?: () => void;
  onHome?: () => void;
  onSupport?: () => void;
  rightSlot?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
  collapseOnScroll?: boolean;
  scrollThreshold?: number;
  scrollContainerRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Vân sóng SVG nhẹ tự vẽ cho AppHeader home (không dùng ảnh)
 */
function HeaderWavyPattern({ className }: { className?: string }) {
  return (
    <svg
      className={cn('absolute inset-0 w-full h-full pointer-events-none opacity-25', className)}
      preserveAspectRatio="none"
      viewBox="0 0 414 140"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M-10 25 C 80 5, 170 50, 260 20 C 330 -5, 380 35, 430 15"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M-10 60 C 90 30, 190 85, 290 45 C 360 20, 400 65, 440 40"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M-10 95 C 100 65, 200 120, 310 75 C 370 50, 410 95, 450 70"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

/**
 * AppHeader: Header chuẩn cho các màn hình theo Spec MoMo
 * 4 variants:
 * - home: Nền xanh lime gradient + vân sóng, SearchPill, chuông thông báo (có badge), icon chat
 * - sub: Nền hồng gradient nhạt, nút back tròn mờ + tiêu đề CĂN TRÁI 18pt bold + ActionCapsule
 * - plain: Nền trắng, viền divider đáy, nút back không nền (tự chuyển khi cuộn nếu collapseOnScroll=true)
 * - splash: Nút back tròn + nút home tròn riêng biệt ở 2 bên
 */
export function AppHeader({
  variant = 'sub',
  title,
  subtitle,
  searchPlaceholder = 'MoMo mới - Trợ thủ Tài chính',
  searchValue,
  onSearchChange,
  onSearchClick,
  bellBadge = 1,
  onBellClick,
  onChatClick,
  onBack,
  onHome,
  onSupport,
  rightSlot,
  children,
  className,
  collapseOnScroll = false,
  scrollThreshold = 35,
  scrollContainerRef,
}: AppHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    if (!collapseOnScroll) return;

    const handleScroll = (target: HTMLElement | Window) => {
      const top = 'scrollY' in target ? target.scrollY : target.scrollTop;
      setIsScrolled(top > scrollThreshold);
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
  }, [collapseOnScroll, scrollThreshold, scrollContainerRef]);

  const activeVariant = collapseOnScroll && isScrolled ? 'plain' : variant;

  // 1. HOME VARIANT
  if (activeVariant === 'home') {
    return (
      <header
        className={cn(
          'relative w-full bg-header-home text-text select-none overflow-hidden transition-colors',
          className
        )}
      >
        <HeaderWavyPattern className="text-lime-900/40" />

        <div className="relative z-10 px-4 pt-2 pb-3 flex flex-col gap-3">
          {/* Top search & action bar row */}
          <div className="flex items-center gap-3">
            <div className="flex-1 cursor-pointer" onClick={onSearchClick}>
              <SearchPill
                variant="on-header"
                icon={<IconSearchSparkle size={18} className="text-brand" />}
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={onSearchChange}
                readOnly={Boolean(onSearchClick)}
                className="bg-surface shadow-xs text-text border border-border/40 cursor-pointer"
              />
            </div>

            {/* Notification and Chat icon buttons */}
            <div className="flex items-center gap-2 shrink-0">
              <IconButton
                variant="glass"
                size="md"
                badge={bellBadge}
                onClick={onBellClick}
                aria-label="Thông báo"
                className="bg-black/20 hover:bg-black/30 text-white"
              >
                <IconBell size={20} />
              </IconButton>

              <IconButton
                variant="glass"
                size="md"
                onClick={onChatClick}
                aria-label="Chat với trợ thủ"
                className="bg-black/20 hover:bg-black/30 text-white"
              >
                <IconChatDots size={20} />
              </IconButton>
            </div>
          </div>

          {/* Extended slot (e.g. for TopActions on home screen) */}
          {children && <div className="w-full pt-1">{children}</div>}
        </div>
      </header>
    );
  }

  // 2. PLAIN VARIANT (White background, pinned when scrolled)
  if (activeVariant === 'plain') {
    return (
      <header
        className={cn(
          'sticky top-0 z-40 w-full h-13 px-4 bg-surface border-b border-border',
          'flex items-center justify-between transition-all select-none',
          className
        )}
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <IconButton
            variant="plain"
            size="sm"
            onClick={onBack}
            aria-label="Quay lại"
            className="text-text hover:bg-black/5"
          >
            <IconArrowBack size={20} />
          </IconButton>

          <div className="flex flex-col min-w-0 flex-1 text-left">
            {typeof title === 'string' ? (
              <h1 className="text-subheading font-bold text-text truncate">{title}</h1>
            ) : (
              title
            )}
            {subtitle && (
              <span className="text-caption text-text-muted truncate">{subtitle}</span>
            )}
          </div>
        </div>

        <div className="shrink-0 ml-3">
          {rightSlot || (
            <ActionCapsule onSupportClick={onSupport} onHomeClick={onHome} />
          )}
        </div>
      </header>
    );
  }

  // 3. SPLASH VARIANT (For loading / splash screen)
  if (activeVariant === 'splash') {
    return (
      <header
        className={cn(
          'w-full h-13 px-4 flex items-center justify-between select-none bg-transparent',
          className
        )}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="Quay lại"
          className="w-9 h-9 rounded-full bg-surface/90 border border-border shadow-xs flex items-center justify-center text-text hover:bg-surface active:bg-black/5 cursor-pointer transition-colors"
        >
          <IconArrowBack size={18} />
        </button>

        {title && <div className="text-body font-bold text-text">{title}</div>}

        <button
          type="button"
          onClick={onHome}
          aria-label="Về trang chủ"
          className="w-9 h-9 rounded-full bg-surface/90 border border-border shadow-xs flex items-center justify-center text-text hover:bg-surface active:bg-black/5 cursor-pointer transition-colors"
        >
          <IconHeaderHome size={18} />
        </button>
      </header>
    );
  }

  // 4. SUB VARIANT (Default: Pink gradient background, left-aligned title, ActionCapsule)
  return (
    <header
      className={cn(
        'w-full min-h-13 px-4 py-2 bg-header-sub text-text flex items-center justify-between select-none transition-colors',
        className
      )}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Quay lại"
          className="w-8 h-8 rounded-full bg-surface/90 border border-border/60 shadow-xs flex items-center justify-center text-text hover:bg-surface active:bg-black/5 cursor-pointer shrink-0 transition-colors"
        >
          <IconArrowBack size={18} />
        </button>

        <div className="flex flex-col min-w-0 flex-1 text-left">
          {typeof title === 'string' ? (
            <h1 className="text-subheading font-bold text-text truncate">{title}</h1>
          ) : (
            title
          )}
          {subtitle && (
            <span className="text-caption text-text-muted truncate">{subtitle}</span>
          )}
        </div>
      </div>

      <div className="shrink-0 ml-3">
        {rightSlot || (
          <ActionCapsule onSupportClick={onSupport} onHomeClick={onHome} />
        )}
      </div>
    </header>
  );
}
