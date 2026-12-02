import { cn } from '@/lib/utils';
import { MoniMascot } from '@/ui/icons';

export interface MoniFloatingButtonProps {
  to: string;
  onNavigate: (to: string) => void;
  tooltip?: string;
  className?: string;
}

const DEFAULT_TOOLTIP = 'Hỏi Moni về cửa hàng nhé!';

export function MoniFloatingButton({
  to,
  onNavigate,
  tooltip = DEFAULT_TOOLTIP,
  className,
}: MoniFloatingButtonProps) {
  return (
    <div
      data-testid="moni-floating-host"
      className={cn(
        'pointer-events-none absolute bottom-3 right-3 z-30 transition-opacity duration-300 motion-reduce:transition-none',
        className
      )}
    >
      <a
        href={to}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(to);
        }}
        aria-label="Mở chat với Moni AI"
        className="pointer-events-auto relative flex items-center justify-center w-14 h-14 rounded-full focus-visible:outline-none group transition-transform duration-200 hover:scale-105 active:scale-95 motion-reduce:transition-none motion-reduce:hover:scale-100 motion-reduce:active:scale-100"
      >
        <span className="pointer-events-none absolute right-16 top-1/2 -translate-y-1/2">
          <span
            role="tooltip"
            className="moni-bubble-enter block w-max max-w-56 rounded-full bg-surface border border-brand/30 shadow-md px-3 py-1.5 text-caption font-semibold text-brand leading-snug text-left line-clamp-2 transition-all duration-200 group-hover:border-brand/60 group-hover:shadow-lg group-focus-visible:border-brand/60 group-focus-visible:shadow-lg motion-reduce:transition-none"
          >
            {tooltip}
          </span>
        </span>
        <span className="inline-flex items-center justify-center w-14 h-14 drop-shadow-moni">
          <MoniMascot
            size={56}
            variant="floating"
            expression="happy"
            track
            aria-hidden
          />
        </span>
      </a>
    </div>
  );
}

export default MoniFloatingButton;
