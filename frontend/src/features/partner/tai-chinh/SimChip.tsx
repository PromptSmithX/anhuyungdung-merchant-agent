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
      aria-pressed={active}
      className={cn(
        'px-3.5 py-1.5 rounded-full whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-colors cursor-pointer select-none leading-none text-caption tabular',
        active
          ? 'bg-brand-soft border border-brand text-brand font-bold'
          : 'bg-bg text-text-muted hover:text-text border border-border font-medium',
        className
      )}
    >
      {label}
    </button>
  );
}

export default SimChip;
