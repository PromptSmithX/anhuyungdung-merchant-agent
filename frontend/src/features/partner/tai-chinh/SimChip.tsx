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
      style={{ height: 38, fontSize: 17 }}
      className={cn(
        'px-3.5 rounded-full whitespace-nowrap shrink-0 inline-flex items-center justify-center transition-all cursor-pointer select-none active:scale-95 leading-none',
        active
          ? 'bg-brand-surface border border-brand text-brand font-bold shadow-2xs'
          : 'bg-bg text-text hover:bg-border/30 border border-transparent font-normal',
        className
      )}
    >
      {label}
    </button>
  );
}

export default SimChip;
