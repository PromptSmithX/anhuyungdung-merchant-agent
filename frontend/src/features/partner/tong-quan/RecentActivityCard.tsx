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
        'w-full bg-surface border border-border rounded-2xl p-4 shadow-card flex flex-col select-none',
        className
      )}
    >
      <h3 className="text-title font-bold text-text mb-2">{title}</h3>

      <div className="flex flex-col items-center justify-center py-4">
        <IconEmptyBox size={86} aria-label="Không có giao dịch" />
        <p className="text-body font-bold text-text text-center mt-3">{emptyText}</p>
      </div>
    </div>
  );
}

export default RecentActivityCard;
