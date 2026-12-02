import { ChevronRight } from 'lucide-react';
import { Link, useInRouterContext } from 'react-router-dom';
import { cn } from '@/lib/utils';
import type { AccountMenuItem, AccountMenuSectionData } from './data';

export interface AccountMenuSectionProps {
  section: AccountMenuSectionData;
  onItemClick?: (item: AccountMenuItem) => void;
  className?: string;
}

/**
 * Thẻ nhóm menu trong tab "Tài khoản":
 * - Nền trắng bo 16 (rounded-2xl)
 * - Tiêu đề đậm lớn ~20 bold (text-heading)
 * - Các mục có `to` điều hướng trực tiếp bằng Link, các mục còn lại gọi onItemClick.
 */
export function AccountMenuSection({
  section,
  onItemClick,
  className,
}: AccountMenuSectionProps) {
  const inRouter = useInRouterContext();

  const rowClassName =
    'w-full flex items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-bg/40 active:bg-bg/70 cursor-pointer outline-none';

  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl shadow-card overflow-hidden select-none',
        className
      )}
    >
      <h3 className="px-3.5 pt-3.5 pb-1 text-heading font-bold text-text leading-tight">
        {section.title}
      </h3>

      <div className="flex flex-col">
        {section.items.map((item) => {
          const IconComponent = item.icon;
          const inner = (
            <>
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div className="relative shrink-0 text-brand flex items-center justify-center">
                  <IconComponent size={26} />
                  {item.hasRedDot && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-danger ring-2 ring-surface shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <span className="text-subheading font-normal text-text truncate">
                    {item.title}
                  </span>
                  {item.chip && (
                    <span
                      className={cn(
                        'inline-flex items-center justify-center px-2 py-0.5 rounded-sm text-search font-medium leading-tight select-none shrink-0',
                        item.chip.variant === 'teal'
                          ? 'bg-partner-teal/15 text-partner-teal'
                          : 'bg-partner-gold-soft text-partner-gold'
                      )}
                    >
                      {item.chip.text}
                    </span>
                  )}
                  {item.badge && (
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-label font-bold bg-accent text-white leading-tight select-none shrink-0">
                      {item.badge.text}
                    </span>
                  )}
                </div>
              </div>

              <ChevronRight
                className="w-4 h-4 text-brand shrink-0"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </>
          );

          if (item.to) {
            return inRouter ? (
              <Link key={item.id} to={item.to} className={rowClassName}>
                {inner}
              </Link>
            ) : (
              <a key={item.id} href={item.to} className={rowClassName}>
                {inner}
              </a>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onItemClick?.(item)}
              className={rowClassName}
            >
              {inner}
            </button>
          );
        })}
      </div>
    </div>
  );
}
