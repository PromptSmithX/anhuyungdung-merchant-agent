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
  /** Chừa 44pt phía trên cho status bar (giả lập trên desktop; trên máy thật dùng safe-area). */
  statusBar?: boolean;
  /** Hiện nút back ở variant sub/plain (mặc định true). */
  showBack?: boolean;
}

/**
 * Vân sóng gợn nhẹ tự vẽ cho AppHeader home (home_1: các đường lượn mảnh, sáng hơn nền lime)
 */
function HeaderWavyPattern({ className }: { className?: string }) {
  const lines = Array.from({ length: 16 }, (_, i) => i);
  return (
    <svg
      className={cn('absolute inset-0 w-full h-full pointer-events-none', className)}
      preserveAspectRatio="none"
      viewBox="0 0 414 270"
      fill="none"
      aria-hidden="true"
    >
      {lines.map((i) => {
        const y = 8 + i * 16;
        const a = 6 + (i % 3) * 2;
        return (
          <path
            key={i}
            d={`M-10 ${y} C 60 ${y - a}, 120 ${y + a}, 200 ${y} S 340 ${y - a}, 430 ${y + a / 2}`}
            stroke="currentColor"
            strokeWidth="1.2"
            opacity={0.22 + (i % 2) * 0.1}
          />
        );
      })}
    </svg>
  );
}

/**
 * AppHeader: Header chuẩn cho các màn hình theo Spec MoMo
 * 4 variants:
 * - home: nền lime + vân sóng, SearchPill trắng 44pt, chuông (badge) + chat nền xanh rêu, slot children (TopActions) bên dưới
 * - sub: nền hồng gradient, nút back tròn trắng mờ 28pt + tiêu đề trái 18pt bold + ActionCapsule 65x28
 * - plain: nền trắng, back không nền (tự chuyển khi cuộn nếu collapseOnScroll=true)
 * - splash: nút back tròn viền mảnh + tiêu đề + nút home tròn viền mảnh (màn loading)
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
  statusBar = false,
  showBack = true,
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
          'relative w-full bg-header-home text-text select-none overflow-hidden',
          statusBar ? 'pt-11' : 'pt-2',
          'pb-24',
          className
        )}
      >
        <HeaderWavyPattern className="text-surface" />

        <div className="relative z-10 flex flex-col gap-3">
          {/* Hàng tìm kiếm + chuông + chat */}
          <div className="flex items-center gap-3 px-3">
            <div className="flex-1 min-w-0" onClick={onSearchClick}>
              <SearchPill
                variant="on-header"
                icon={<IconSearchSparkle size={22} />}
                placeholder={searchPlaceholder}
                value={searchValue}
                onChange={onSearchChange}
                readOnly={Boolean(onSearchClick)}
                className="h-11 pl-2.5 shadow-none border-border/60 text-text [&_input]:text-search [&_input]:placeholder:text-text-muted"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <div className="relative">
                <IconButton
                  variant="plain"
                  size="sm"
                  onClick={onBellClick}
                  aria-label="Thông báo"
                  className="w-8 h-8 rounded-full bg-header-action hover:bg-header-action active:bg-header-action text-white backdrop-blur-none"
                >
                  <IconBell size={20} className="text-white" />
                </IconButton>
                {bellBadge > 0 && (
                  <span
                    className="absolute -top-1.5 -right-1.5 min-w-4 h-4 px-1 rounded-full bg-danger text-white text-caption font-bold flex items-center justify-center leading-none pointer-events-none"
                    aria-label={`${bellBadge} thông báo`}
                  >
                    {bellBadge > 99 ? '99+' : bellBadge}
                  </span>
                )}
              </div>

              <IconButton
                variant="plain"
                size="sm"
                onClick={onChatClick}
                aria-label="Chat với trợ thủ"
                className="w-8 h-8 rounded-full bg-header-action hover:bg-header-action active:bg-header-action text-white backdrop-blur-none"
              >
                <IconChatDots size={20} className="text-white" />
              </IconButton>
            </div>
          </div>

          {/* Slot mở rộng (TopActions của màn home) */}
          {children && <div className="w-full">{children}</div>}
        </div>
      </header>
    );
  }

  // 2. SPLASH VARIANT
  if (activeVariant === 'splash') {
    return (
      <header
        className={cn(
          'w-full px-3 pb-3 flex items-center gap-2 select-none bg-transparent',
          statusBar ? 'pt-11' : 'pt-3',
          className
        )}
      >
        <button
          type="button"
          onClick={onBack}
          aria-label="Quay lại"
          className="w-7 h-7 rounded-full bg-surface/80 border border-border flex items-center justify-center text-text cursor-pointer shrink-0"
        >
          <IconArrowBack size={16} />
        </button>

        {title ? (
          <div className="flex-1 min-w-0 text-subheading font-bold text-text truncate">{title}</div>
        ) : (
          <div className="flex-1" />
        )}

        <button
          type="button"
          onClick={onHome}
          aria-label="Về trang chủ"
          className="w-7 h-7 rounded-full bg-surface/80 border border-border flex items-center justify-center text-text cursor-pointer shrink-0"
        >
          <IconHeaderHome size={16} />
        </button>
      </header>
    );
  }

  // 3. SUB / PLAIN VARIANTS (cùng bố cục, khác nền)
  const isPlain = activeVariant === 'plain';
  return (
    <header
      className={cn(
        'w-full px-4 pb-3 flex items-center gap-2 select-none',
        statusBar ? 'pt-11' : 'pt-3',
        isPlain ? 'sticky top-0 z-40 bg-surface' : 'bg-header-sub',
        className
      )}
    >
      {showBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Quay lại"
          className={cn(
            'w-9 h-9 rounded-full flex items-center justify-center text-text cursor-pointer shrink-0',
            isPlain ? 'bg-transparent' : 'bg-surface/70'
          )}
        >
          <IconArrowBack size={20} />
        </button>
      )}

      <div className="flex flex-col min-w-0 flex-1 text-left">
        {typeof title === 'string' ? (
          <h1 className="text-subheading font-bold text-text truncate leading-7">{title}</h1>
        ) : (
          title
        )}
        {subtitle && <span className="text-caption text-text-muted truncate">{subtitle}</span>}
      </div>

      <div className="shrink-0">
        {rightSlot || (
          <ActionCapsule
            tone={isPlain ? 'plain' : 'glass'}
            onSupportClick={onSupport}
            onHomeClick={onHome}
          />
        )}
      </div>
    </header>
  );
}
