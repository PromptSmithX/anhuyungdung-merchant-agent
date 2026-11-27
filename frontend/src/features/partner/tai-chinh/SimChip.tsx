import { cn } from '@/lib/utils';

export interface SimChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
  className?: string;
}

export function SimChip({ label, active, onClick, className }: SimChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-3.5 py-1.5 rounded-full text-caption transition-all cursor-pointer select-none active:scale-95',
        active
          ? 'bg-brand-surface border border-brand text-brand font-semibold shadow-2xs'
          : 'bg-bg text-text hover:bg-border/30 border border-transparent font-normal',
        className
      )}
    >
      {label}
    </button>
  );
}

export default SimChip;
