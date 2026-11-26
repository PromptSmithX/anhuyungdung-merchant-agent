import { cn } from '@/lib/utils';
import { SectionCard } from '@/patterns/SectionCard';
import { DEFAULT_CHECKLIST_ITEMS } from '../types';

export interface OnboardingChecklistProps {
  onItemClick?: (id: string, title: string) => void;
  className?: string;
}

/**
 * OnboardingChecklist: Khối "Bắt đầu với MoMo"
 * - Header = icon nhỏ hồng + tiêu đề + ">" tròn + "•••"
 * - Phụ đề "4 bước đơn giản để bắt đầu"
 * - 4 dòng KHÔNG có nền tròn sau icon, KHÔNG divider, KHÔNG chevron sau "Xem ngay"
 * - Nội dung: Mở tài khoản, Liên kết ngân hàng, Nạp tiền vào ví, Khám phá dịch vụ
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
          <div className="flex items-center justify-between">
            {/* Trái: Icon nhỏ hồng + tiêu đề */}
            <div className="flex items-center gap-1.5">
              <span className="w-4 h-4 rounded-full bg-brand text-white flex items-center justify-center text-micro font-bold shrink-0">
                ✓
              </span>
              <h3 className="text-subheading font-bold text-text">
                Bắt đầu với MoMo
              </h3>
            </div>

            {/* Phải: nút ">" tròn xám + nút "•••" */}
            <div className="flex items-center gap-2">
              <span
                className="w-6 h-6 rounded-full bg-border/60 text-text text-caption font-bold flex items-center justify-center cursor-pointer hover:bg-border transition-colors"
                aria-label="Xem thêm checklist"
              >
                ›
              </span>
              <span
                className="w-6 h-6 text-text-muted text-caption font-bold flex items-center justify-center cursor-pointer tracking-widest hover:text-text transition-colors"
                aria-label="Tùy chọn checklist"
              >
                •••
              </span>
            </div>
          </div>

          <p className="text-caption text-text-muted mt-0.5">
            4 bước đơn giản để bắt đầu
          </p>
        </div>
      }
    >
      <div className="flex flex-col gap-2 -my-1">
        {DEFAULT_CHECKLIST_ITEMS.map((item) => (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onItemClick?.(item.id, item.title)}
            onKeyDown={(e) => e.key === 'Enter' && onItemClick?.(item.id, item.title)}
            className="py-2.5 flex items-center justify-between gap-3 cursor-pointer group hover:bg-black/5 -mx-4 px-4 transition-colors outline-none"
          >
            {/* Leading icon: KHÔNG có nền tròn */}
            <div className="w-8 h-8 flex items-center justify-center shrink-0">
              {item.icon}
            </div>

            {/* Content: Tiêu đề + Phụ đề */}
            <div className="flex-1 min-w-0">
              <h4 className="text-body font-bold text-text truncate group-hover:text-brand transition-colors">
                {item.title}
              </h4>
              <p className="text-caption text-text-muted truncate mt-0.5">
                {item.subtitle}
              </p>
            </div>

            {/* Trailing action: KHÔNG chevron */}
            <div className="shrink-0 flex items-center">
              <span className="text-caption font-bold text-text group-hover:text-brand transition-colors">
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
