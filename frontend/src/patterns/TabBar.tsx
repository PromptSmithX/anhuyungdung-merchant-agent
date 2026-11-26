import type { ReactNode } from 'react';
import { NavLink, useInRouterContext } from 'react-router-dom';
import { cn } from '@/lib/utils';
import {
  IconTabMomo,
  IconTabDiscount,
  IconTabQrFloating,
  IconTabHistory,
  IconTabProfile,
  IconTabSubHome,
  IconTabSubHistory,
  IconTabSubCrown,
} from '@/ui/icons';

export interface TabBarItem {
  id?: string;
  label: string;
  to: string;
  icon: ReactNode;
  activeIcon?: ReactNode;
  badge?: number;
  isFloating?: boolean;
}

export interface TabBarProps {
  variant?: 'main' | 'sub-app';
  items?: TabBarItem[];
  activePath?: string;
  onTabClick?: (item: TabBarItem, index: number) => void;
  className?: string;
}

const DEFAULT_MAIN_ITEMS: TabBarItem[] = [
  {
    id: 'momo',
    label: 'MoMo',
    to: '/',
    icon: <IconTabMomo size={24} />,
  },
  {
    id: 'deals',
    label: 'Ưu đãi',
    to: '/deals',
    icon: <IconTabDiscount size={24} />,
  },
  {
    id: 'qr',
    label: 'Quét Mã',
    to: '/qr',
    icon: <IconTabQrFloating size={28} className="text-white" />,
    isFloating: true,
  },
  {
    id: 'history',
    label: 'Lịch sử GD',
    to: '/history',
    icon: <IconTabHistory size={24} />,
  },
  {
    id: 'profile',
    label: 'Tôi',
    to: '/profile',
    icon: <IconTabProfile size={24} />,
  },
];

const DEFAULT_SUB_APP_ITEMS: TabBarItem[] = [
  {
    id: 'home',
    label: 'Trang chủ',
    to: '/',
    icon: <IconTabSubHome size={22} />,
  },
  {
    id: 'history',
    label: 'Lịch sử nhận tiền',
    to: '/history',
    icon: <IconTabSubHistory size={22} />,
  },
  {
    id: 'vip',
    label: 'VIP Club',
    to: '/vip',
    icon: <IconTabSubCrown size={22} />,
  },
];

/**
 * Đường cong khoét tinh tế quanh nút QR nổi ở trung tâm TabBar main
 */
function NotchCurvedCutout() {
  return (
    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-28 h-4 pointer-events-none overflow-hidden flex justify-center">
      <svg
        viewBox="0 0 112 16"
        className="w-full h-full fill-surface drop-shadow-xs"
        preserveAspectRatio="none"
      >
        <path d="M 0 16 C 18 16, 26 4, 38 2 C 48 0, 64 0, 74 2 C 86 4, 94 16, 112 16 Z" />
      </svg>
    </div>
  );
}

/**
 * TabBarItemLink: Renderer cho từng mục tab, hỗ trợ cả trong Router context và ngoài Router
 */
function TabBarItemLink({
  item,
  index,
  variant,
  inRouter,
  isActivePath,
  onTabClick,
}: {
  item: TabBarItem;
  index: number;
  variant: 'main' | 'sub-app';
  inRouter: boolean;
  isActivePath: boolean;
  onTabClick?: (item: TabBarItem, index: number) => void;
}) {
  const content = (active: boolean) => {
    // 1. FLOATING QR BUTTON (Chỉ xuất hiện ở main tabbar)
    if (item.isFloating) {
      return (
        <div className="relative -top-5 flex flex-col items-center select-none group">
          {/* Circular floating button */}
          <div
            className={cn(
              'w-14 h-14 rounded-full bg-brand text-white flex items-center justify-center',
              'ring-4 ring-surface shadow-card transition-transform duration-200 group-hover:scale-105 active:scale-95'
            )}
          >
            {item.icon}
          </div>

          {/* Pill label under floating circle */}
          <div className="mt-1 px-2.5 py-0.5 rounded-full bg-brand text-white text-caption font-bold tracking-tight shadow-xs whitespace-nowrap">
            {item.label}
          </div>
        </div>
      );
    }

    // 2. STANDARD TAB ITEM
    const indicatorWidth = variant === 'main' ? 'w-12' : 'w-11';

    return (
      <div className="relative flex flex-col items-center justify-center w-full h-full py-1 gap-1 select-none transition-colors">
        {/* Active Pink Indicator Bar at the TOP edge of the tab */}
        {active && (
          <span
            className={cn(
              'absolute top-0 left-1/2 -translate-x-1/2 h-0.5 bg-brand rounded-full transition-all duration-200',
              indicatorWidth
            )}
            aria-hidden="true"
          />
        )}

        {/* Tab Icon with optional badge */}
        <div className="relative flex items-center justify-center shrink-0">
          <span
            className={cn(
              'transition-colors',
              active ? 'text-brand' : 'text-text-subtle'
            )}
          >
            {active && item.activeIcon ? item.activeIcon : item.icon}
          </span>

          {item.badge !== undefined && item.badge > 0 && (
            <span className="absolute -top-1 -right-2 min-w-3.5 h-3.5 px-0.5 rounded-full bg-danger text-white text-caption font-bold flex items-center justify-center leading-none ring-1 ring-surface">
              {item.badge > 99 ? '99+' : item.badge}
            </span>
          )}
        </div>

        {/* Tab Label */}
        <span
          className={cn(
            'text-caption tracking-tight leading-none text-center transition-colors',
            active ? 'text-brand font-semibold' : 'text-text-subtle font-medium'
          )}
        >
          {item.label}
        </span>
      </div>
    );
  };

  if (inRouter) {
    return (
      <NavLink
        to={item.to}
        onClick={() => onTabClick?.(item, index)}
        className={cn(
          'flex-1 flex flex-col items-center justify-center h-full relative cursor-pointer focus:outline-none',
          item.isFloating && 'overflow-visible'
        )}
      >
        {({ isActive }) => content(isActivePath || isActive)}
      </NavLink>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onTabClick?.(item, index)}
      className={cn(
        'flex-1 flex flex-col items-center justify-center h-full relative cursor-pointer focus:outline-none bg-transparent border-none',
        item.isFloating && 'overflow-visible'
      )}
    >
      {content(isActivePath)}
    </button>
  );
}

/**
 * TabBar: Thanh điều hướng đáy ứng dụng chuẩn MoMo
 * 2 variants:
 * - main: 5 mục (MoMo, Ưu đãi, QR nổi ở giữa, Giao dịch, Tôi). Mục active có vạch hồng ở mép trên. Có đường cong khoét quanh nút QR.
 * - sub-app: 3 mục (Trang chủ, Lịch sử nhận tiền, VIP Club). Vạch hồng mép trên mục active.
 */
export function TabBar({
  variant = 'main',
  items,
  activePath,
  onTabClick,
  className,
}: TabBarProps) {
  const inRouter = useInRouterContext();

  const effectiveItems =
    items || (variant === 'main' ? DEFAULT_MAIN_ITEMS : DEFAULT_SUB_APP_ITEMS);

  return (
    <nav
      aria-label="Thanh điều hướng"
      className={cn(
        'sticky bottom-0 left-0 right-0 z-40 w-full bg-surface border-t border-border/60 shadow-sheet pb-safe select-none',
        variant === 'main' ? 'h-14 overflow-visible' : 'h-13 overflow-hidden',
        className
      )}
    >
      {/* Curved notch at top of bar for variant main */}
      {variant === 'main' && <NotchCurvedCutout />}

      <div className="relative w-full h-full max-w-mobile mx-auto flex items-center justify-around px-1">
        {effectiveItems.map((item, idx) => {
          const isItemActive =
            activePath !== undefined ? activePath === item.to : false;

          return (
            <TabBarItemLink
              key={item.id || item.to || idx}
              item={item}
              index={idx}
              variant={variant}
              inRouter={inRouter}
              isActivePath={isItemActive}
              onTabClick={onTabClick}
            />
          );
        })}
      </div>
    </nav>
  );
}
