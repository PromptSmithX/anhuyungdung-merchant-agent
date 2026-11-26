import { Bot, BarChart3, Users } from 'lucide-react';
import type { TabBarItem } from '@/patterns/TabBar';
import { TabBar } from '@/patterns/TabBar';

const MINIAPP_TAB_ITEMS: TabBarItem[] = [
  {
    id: 'chat',
    label: 'Trợ lý',
    to: '/chat',
    icon: <Bot size={24} strokeWidth={2} />,
  },
  {
    id: 'insights',
    label: 'Tổng quan',
    to: '/insights',
    icon: <BarChart3 size={24} strokeWidth={2} />,
  },
  {
    id: 'customers',
    label: 'Khách hàng',
    to: '/customers',
    icon: <Users size={24} strokeWidth={2} />,
  },
];

export interface MiniappTabBarProps {
  activePath?: string;
  className?: string;
  onTabClick?: (item: TabBarItem, index: number) => void;
}

/**
 * MiniappTabBar: TabBar chuẩn sub-app 3 mục cho Miniapp Trợ lý AI MoMo:
 * 1. Trợ lý (/chat)
 * 2. Tổng quan (/insights)
 * 3. Khách hàng (/customers)
 */
export function MiniappTabBar({ activePath, className, onTabClick }: MiniappTabBarProps) {
  return (
    <TabBar
      variant="sub-app"
      items={MINIAPP_TAB_ITEMS}
      activePath={activePath}
      className={className}
      onTabClick={onTabClick}
    />
  );
}

export default MiniappTabBar;
