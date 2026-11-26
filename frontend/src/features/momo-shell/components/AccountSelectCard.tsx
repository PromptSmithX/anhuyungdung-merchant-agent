import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/format';
import { IconMomoLogo } from '@/ui/icons';

export interface AccountSelectCardProps {
  name?: string;
  balance: number;
  selected?: boolean;
  onClick?: () => void;
  className?: string;
}

/**
 * AccountSelectCard: thẻ chọn nguồn tiền (nap_rut) — viền hồng 2pt + nền hồng phấn,
 * logo MoMo tròn, tên + số dư.
 */
export function AccountSelectCard({
  name = 'Ví MoMo',
  balance,
  selected = true,
  onClick,
  className,
}: AccountSelectCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        'w-full h-15 rounded-md border-2 flex items-center gap-3 px-2.5 text-left select-none cursor-pointer',
        selected ? 'bg-brand-soft border-brand-border/60' : 'bg-surface border-border',
        className
      )}
    >
      <span className="w-6 h-6 rounded-full bg-brand-strong flex items-center justify-center shrink-0">
        <IconMomoLogo size={16} />
      </span>
      <span className="flex flex-col min-w-0">
        <span className="text-body font-medium text-text leading-tight">{name}</span>
        <span className="text-body text-text-muted leading-tight mt-0.5">
          {formatCurrency(balance)}
        </span>
      </span>
    </button>
  );
}

export default AccountSelectCard;
