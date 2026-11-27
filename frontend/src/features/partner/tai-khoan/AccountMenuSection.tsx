import { ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/ui/Badge';
import type { AccountMenuItem, AccountMenuSectionData } from './data';

export interface AccountMenuSectionProps {
  section: AccountMenuSectionData;
  onItemClick?: (item: AccountMenuItem) => void;
  className?: string;
}

/**
 * Thẻ nhóm menu trong tab "Tài khoản":
 * - Nền trắng bo 16 (rounded-2xl)
 * - Tiêu đề đậm lớn
 * - Mỗi hàng cao ~56px, icon nét hồng 24 trái, chữ đen, chevron › HỒNG phải, không vạch kẻ
 * - Hỗ trợ chip vàng "Hạn mức tạm thời", badge cam "Mới", chấm đỏ góc icon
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
      {/* Tiêu đề nhóm */}
      <h3 className="px-4 pt-3.5 pb-1 text-title font-bold text-text leading-tight">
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
              className="w-full flex items-center justify-between gap-3 px-4 py-3.5 min-h-14 text-left transition-colors hover:bg-black/[0.015] active:bg-black/[0.03] cursor-pointer outline-none"
            >
              {/* Bên trái: Icon nét hồng 24 + Chấm đỏ nếu có + Tên mục */}
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div className="relative shrink-0 text-brand flex items-center justify-center">
                  <IconComponent size={24} />
                  {item.hasRedDot && (
                    <span
                      className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-danger ring-2 ring-surface shrink-0"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <span className="text-body font-normal text-text truncate">
                  {item.title}
                </span>
              </div>

              {/* Bên phải: Chip vàng / Badge cam + Chevron HỒNG */}
              <div className="flex items-center gap-2 shrink-0">
                {item.chip && (
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-full text-caption font-semibold bg-partner-gold-soft text-partner-gold leading-tight select-none shrink-0">
                    {item.chip.text}
                  </span>
                )}
                {item.badge && (
                  <Badge variant={item.badge.variant}>
                    {item.badge.text}
                  </Badge>
                )}
                <ChevronRight
                  className="w-4 h-4 text-brand shrink-0"
                  strokeWidth={2.5}
                  aria-hidden="true"
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
