import { cn } from '@/lib/utils';
import { IconEmptyLedgerBox } from '@/ui/icons/partner/LedgerIcons';

export interface LedgerEmptyStateProps {
  title?: string;
  description?: string;
  className?: string;
}

/**
 * Trạng thái rỗng giao dịch:
 * - Minh họa hộp hồng mở nắp + kính lúp xanh lá (SVG)
 * - "Không có giao dịch nào" đậm
 * - "Bạn chọn khung thời gian khác nhé"
 */
export function LedgerEmptyState({
  title = 'Không có giao dịch nào',
  description = 'Bạn chọn khung thời gian khác nhé',
  className,
}: LedgerEmptyStateProps) {
  return (
    <div
      className={cn(
        'w-full py-8 px-4 flex flex-col items-center justify-center text-center select-none',
        className
      )}
    >
      <div className="flex items-center justify-center mb-3">
        <IconEmptyLedgerBox size={130} />
      </div>
      <h3 className="text-subheading font-semibold text-text leading-snug">{title}</h3>
      <p className="text-title text-text-muted mt-1 leading-normal">{description}</p>
    </div>
  );
}

export default LedgerEmptyState;
