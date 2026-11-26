import { cn } from '@/lib/utils';
import { SectionCard } from '@/patterns/SectionCard';
import { DEFAULT_CHECKLIST_ITEMS } from '../types';

export interface OnboardingChecklistProps {
  onItemClick?: (id: string, title: string) => void;
  className?: string;
}

/**
 * OnboardingChecklist: Khối "Bắt đầu với MoMo"
 * - Header: icon nhỏ hồng robot/QR + tiêu đề + nút ">" đặt NGAY SAU tiêu đề, "•••" ở mép phải
 * - Phụ đề: "4 bước đơn giản để bắt đầu"
 * - Mỗi dòng cao ~48pt (giảm padding, khoảng cách chuẩn ~96px @2x)
 * - 4 dòng KHÔNG nền tròn sau icon, KHÔNG divider, KHÔNG chevron sau "Xem ngay"
 */
export function OnboardingChecklist({
  onItemClick,
  className,
}: OnboardingChecklistProps) {
  return (
    <SectionCard
      className={cn('select-none', className)}
      header={
        <div className="w-full">
          <div className="flex items-center w-full">
            {/* Trái: Icon nhỏ hồng dạng robot/QR + tiêu đề + nút ">" ngay sau tiêu đề */}
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="w-5 h-5 flex items-center justify-center shrink-0 text-brand" aria-hidden="true">
                <svg viewBox="0 0 20 20" className="w-4 h-4 fill-current" aria-hidden="true">
                  <rect x="3" y="5" width="14" height="12" rx="3" />
                  <circle cx="7" cy="11" r="1.5" fill="var(--color-surface)" />
                  <circle cx="13" cy="11" r="1.5" fill="var(--color-surface)" />
                  <rect x="8.5" y="2" width="3" height="3" rx="0.5" />
                </svg>
              </span>
              <h3 className="text-subheading font-bold text-text truncate">
                Bắt đầu với MoMo
              </h3>
              <span
                className="w-5 h-5 rounded-full bg-border/60 text-text text-caption font-bold flex items-center justify-center cursor-pointer hover:bg-border transition-colors ml-0.5 shrink-0"
                aria-label="Xem thêm checklist"
              >
                ›
              </span>
            </div>

            {/* Phải: nút "•••" ở mép phải */}
            <span
              className="w-6 h-6 text-text-muted text-caption font-bold flex items-center justify-center cursor-pointer tracking-widest hover:text-text transition-colors ml-auto shrink-0"
              aria-label="Tùy chọn checklist"
            >
              •••
            </span>
          </div>

          <p className="text-caption text-text-muted mt-0.5">
            4 bước đơn giản để bắt đầu
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-1 -my-1">
        {DEFAULT_CHECKLIST_ITEMS.map((item) => (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onItemClick?.(item.id, item.title)}
            onKeyDown={(e) => e.key === 'Enter' && onItemClick?.(item.id, item.title)}
            className="py-1.5 min-h-12 flex items-center justify-between gap-3 cursor-pointer group hover:bg-black/5 -mx-4 px-4 transition-colors outline-none"
          >
            {/* Leading icon: KHÔNG có nền tròn */}
            <div className="w-6 h-6 flex items-center justify-center shrink-0">
              {item.icon}
            </div>

            {/* Content: Tiêu đề + Phụ đề */}
            <div className="flex-1 min-w-0">
              <h4 className="text-body font-normal text-text truncate group-hover:text-brand transition-colors">
                {item.title}
              </h4>
              <p className="text-caption text-text-muted truncate">
                {item.subtitle}
              </p>
            </div>

            {/* Trailing action: "Xem ngay" (KHÔNG chevron) */}
            <div className="shrink-0 flex items-center">
              <span className="text-caption font-semibold text-text group-hover:text-brand transition-colors">
                {item.actionText ?? 'Xem ngay'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export default OnboardingChecklist;
