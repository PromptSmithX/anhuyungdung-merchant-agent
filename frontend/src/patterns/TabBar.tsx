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
  badge?: number | string;
  isFloating?: boolean;
}

export interface TabBarProps {
  variant?: 'main' | 'sub-app';
  items?: TabBarItem[];
  activePath?: string;
  onTabClick?: (item: TabBarItem, index: number, event?: React.MouseEvent) => void;
  className?: string;
}

const DEFAULT_MAIN_ITEMS: TabBarItem[] = [
  {
    id: 'momo',
    label: 'MoMo',
    to: '/',
    icon: <IconTabMomo size={26} />,
  },
  {
    id: 'deals',
    label: 'Ưu đãi',
    to: '/deals',
    icon: <IconTabDiscount size={26} />,
  },
  {
    id: 'qr',
    label: 'QR ngân hàng',
    to: '/qr',
    icon: <IconTabQrFloating size={24} className="text-white" />,
    isFloating: true,
  },
  {
    id: 'history',
    label: 'Giao dịch',
    to: '/history',
    icon: <IconTabHistory size={26} />,
  },
  {
    id: 'profile',
    label: 'Tôi',
    to: '/profile',
    icon: <IconTabProfile size={26} />,
  },
];

const DEFAULT_SUB_APP_ITEMS: TabBarItem[] = [
  {
    id: 'home',
    label: 'Trang chủ',
    to: '/',
    icon: <IconTabSubHome size={26} />,
  },
  {
    id: 'history',
    label: 'Lịch sử nhận tiền',
    to: '/history',
    icon: <IconTabSubHistory size={26} />,
  },
  {
    id: 'vip',
    label: 'VIP Club',
    to: '/vip',
    icon: <IconTabSubCrown size={26} />,
  },
];

/**
 * Đường cong nhẹ nâng mép trên bar quanh nút QR nổi (home_1: vòng cung ~80 x 12pt)
 */
function NotchCurvedCutout() {
  return (
    <svg
      viewBox="0 0 140 20"
      className="absolute left-1/2 -translate-x-1/2 -top-5 w-35 h-5 pointer-events-none"
      aria-hidden="true"
    >
      <path d="M0 19.5 C 36 19.5, 44 0.5, 70 0.5 S 104 19.5, 140 19.5 L140 20 L0 20 Z" className="fill-surface" />
      <path d="M0 19.5 C 36 19.5, 44 0.5, 70 0.5 S 104 19.5, 140 19.5" fill="none" className="stroke-border" strokeWidth="1" />
    </svg>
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
  hasActivePath,
  onTabClick,
}: {
  item: TabBarItem;
  index: number;
  variant: 'main' | 'sub-app';
  inRouter: boolean;
  isActivePath: boolean;
  hasActivePath: boolean;
  onTabClick?: (item: TabBarItem, index: number, event?: React.MouseEvent) => void;
}) {
  const content = (active: boolean) => {
    // 1. FLOATING QR BUTTON (chỉ ở main tabbar): vòng hồng 44pt viền trắng 4pt tâm mép trên bar, nhãn pill hồng 16pt chồng mép dưới
    if (item.isFloating) {
      return (
        <div className="absolute inset-0 select-none group">
          <div
            className={cn(
              'absolute left-1/2 -translate-x-1/2 top-0 -translate-y-1/2 w-11 h-11 rounded-full bg-brand text-white',
              'flex items-center justify-center ring-4 ring-surface transition-transform duration-200 active:scale-95'
            )}
          >
            {item.icon}
          </div>
          <div className="absolute left-1/2 -translate-x-1/2 top-3.5 h-4 px-1.5 rounded-full bg-brand text-white text-pill font-bold leading-none tracking-tight whitespace-nowrap flex items-center justify-center shadow-xs">
            {item.label}
          </div>
        </div>
      );
    }

    // 2. STANDARD TAB ITEM
    const inactiveColor = variant === 'main' ? 'text-tab-inactive' : 'text-text-muted';

    return (
      <div className="relative flex flex-col items-center w-full h-full pt-3.5 gap-1 select-none">
        {/* Vạch hồng 44 x 2pt ở MÉP TRÊN của mục active */}
        {active && (
          <span
            className="absolute top-0 left-1/2 -translate-x-1/2 h-0.5 w-11 bg-brand rounded-full"
            aria-hidden="true"
          />
        )}

        <div className="relative flex items-center justify-center shrink-0 w-6 h-6">
          <span className={cn('transition-colors', active ? 'text-brand' : inactiveColor)}>
            {active && item.activeIcon ? item.activeIcon : item.icon}
          </span>

          {typeof item.badge === 'string' && item.badge.length > 0 ? (
            <span className="absolute -top-1 -right-3 min-w-3.5 h-3.5 px-1.5 rounded-full bg-accent text-white text-micro font-bold flex items-center justify-center leading-none whitespace-nowrap shadow-xs pointer-events-none">
              {item.badge}
            </span>
          ) : (
            typeof item.badge === 'number' && item.badge > 0 && (
              <span className="absolute -top-1 -right-2 min-w-3.5 h-3.5 px-0.5 rounded-full bg-danger text-white text-micro font-bold flex items-center justify-center leading-none pointer-events-none">
                {item.badge > 99 ? '99+' : item.badge}
              </span>
            )
          )}
        </div>

        <span
          className={cn(
            'text-caption font-medium leading-4 text-center whitespace-nowrap transition-colors',
            active ? 'text-brand' : inactiveColor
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
        onClick={(e) => {
          if (item.to === '#' || item.id === 'community') {
            e.preventDefault();
          }
          onTabClick?.(item, index, e);
        }}
        className={cn(
          'flex-1 flex flex-col items-center justify-center h-full relative cursor-pointer focus:outline-none',
          item.isFloating && 'overflow-visible'
        )}
      >
        {({ isActive }) => content(hasActivePath ? isActivePath : (item.to !== '#' && isActive))}
      </NavLink>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        if (item.to === '#' || item.id === 'community') {
          e.preventDefault();
        }
        onTabClick?.(item, index, e);
      }}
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
        'relative w-full bg-surface border-t border-border pb-safe select-none overflow-visible',
        className
      )}
    >
      {/* Vòng cung nâng mép trên quanh nút QR (main) */}
      {variant === 'main' && <NotchCurvedCutout />}

      <div className="relative w-full h-13 max-w-mobile mx-auto flex">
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
              hasActivePath={activePath !== undefined}
              onTabClick={onTabClick}
            />
          );
        })}
      </div>
    </nav>
  );
}
