import { ChevronRight } from 'lucide-react';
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
 * - Mỗi hàng cao ~50pt (py-3), icon nét hồng 26 trái, chữ đen ~17 regular (text-subheading), chevron › HỒNG phải
 * - Badge/chip nằm ngay sau nhãn (gap-2), không đẩy sang phải
 */
export function AccountMenuSection({
  section,
  onItemClick,
  className,
}: AccountMenuSectionProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface rounded-2xl shadow-card overflow-hidden select-none',
        className
      )}
    >
      {/* Tiêu đề nhóm: ~20 bold (text-heading) */}
      <h3 className="px-3.5 pt-3.5 pb-1 text-heading font-bold text-text leading-tight">
        {section.title}
      </h3>

      {/* Danh sách các hàng */}
      <div className="flex flex-col">
        {section.items.map((item) => {
          const IconComponent = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onItemClick?.(item)}
              className="w-full flex items-center justify-between gap-2 px-3.5 py-3 text-left transition-colors hover:bg-black/[0.015] active:bg-black/[0.03] cursor-pointer outline-none"
            >
              {/* Bên trái: Icon nét hồng 26 + Chấm đỏ nếu có + Tên mục + Badge/Chip inline ngay sau tên */}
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
                    <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-sm text-search font-medium bg-partner-gold-soft text-partner-gold leading-tight select-none shrink-0">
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

              {/* Bên phải: Chevron HỒNG duy nhất ở mép phải */}
              <ChevronRight
                className="w-4 h-4 text-brand shrink-0"
                strokeWidth={2.5}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
