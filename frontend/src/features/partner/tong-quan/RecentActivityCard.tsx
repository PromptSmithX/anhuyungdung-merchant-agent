import { cn } from '@/lib/utils';
import { IconEmptyBox } from '@/ui/icons';

export interface RecentActivityCardProps {
  className?: string;
  title?: string;
  emptyText?: string;
}

export function RecentActivityCard({
  className,
  title = 'Hoạt động gần đây',
  emptyText = 'Không tìm thấy giao dịch',
}: RecentActivityCardProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface border border-border/80 rounded-2xl px-4 py-3.5 shadow-card flex flex-col justify-between h-activity-card select-none',
        className
      )}
    >
      <h3 className="text-title font-medium text-text leading-snug">{title}</h3>

      <div className="flex flex-col items-center justify-center -mt-1 pb-1">
        <IconEmptyBox size={44} aria-label="Không có giao dịch" />
        <p className="text-title font-semibold text-text text-center mt-1 leading-snug">
          {emptyText}
        </p>
      </div>
    </div>
  );
}

export default RecentActivityCard;
