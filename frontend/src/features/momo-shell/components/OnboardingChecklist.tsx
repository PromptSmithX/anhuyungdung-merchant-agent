import { cn } from '@/lib/utils';
import { SectionCard } from '@/patterns/SectionCard';
import { SectionHeader } from '@/patterns/SectionHeader';
import { DEFAULT_CHECKLIST_ITEMS } from '../types';

export interface OnboardingChecklistProps {
  onItemClick?: (id: string, title: string) => void;
  className?: string;
}

/**
 * OnboardingChecklist: Khối "Bắt đầu với MoMo" gồm 4 bước làm quen
 * Tiêu đề, subtitle, icon dẫn đầu, link "Xem ngay" chữ đậm
 */
export function OnboardingChecklist({
  onItemClick,
  className,
}: OnboardingChecklistProps) {
  return (
    <SectionCard
      className={cn('select-none', className)}
      header={
        <div>
          <SectionHeader title="Bắt đầu với MoMo" action="none" />
          <p className="text-caption text-text-muted mt-0.5">
            4 bước đơn giản để làm quen với MoMo
          </p>
        </div>
      }
    >
      <div className="flex flex-col divide-y divide-border/60 -my-2">
        {DEFAULT_CHECKLIST_ITEMS.map((item) => (
          <div
            key={item.id}
            role="button"
            tabIndex={0}
            onClick={() => onItemClick?.(item.id, item.title)}
            onKeyDown={(e) => e.key === 'Enter' && onItemClick?.(item.id, item.title)}
            className="py-3 flex items-center justify-between gap-3 cursor-pointer group hover:bg-black/5 -mx-4 px-4 transition-colors outline-none"
          >
            {/* Leading icon */}
            <div className="w-10 h-10 rounded-md bg-brand-soft/80 flex items-center justify-center shrink-0 text-brand">
              {item.icon}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <h4 className="text-body font-bold text-text truncate group-hover:text-brand transition-colors">
                {item.title}
              </h4>
              <p className="text-caption text-text-muted truncate mt-0.5">
                {item.subtitle}
              </p>
            </div>

            {/* Trailing action */}
            <div className="shrink-0 flex items-center gap-1">
              <span className="text-caption font-bold text-text group-hover:text-brand transition-colors">
                {item.actionText ?? 'Xem ngay'}
              </span>
              <span className="text-text-subtle group-hover:text-brand text-caption font-bold transition-colors" aria-hidden="true">
                ›
              </span>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
}

export default OnboardingChecklist;
