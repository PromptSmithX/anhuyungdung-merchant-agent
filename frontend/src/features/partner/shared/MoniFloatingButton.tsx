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
        <span
          role="tooltip"
          className="pointer-events-none opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:translate-y-0 transition-all duration-200 motion-reduce:transition-none absolute right-16 bottom-3 whitespace-nowrap rounded-full bg-surface border border-brand/30 shadow-md px-3 py-1 text-caption font-semibold text-brand"
        >
          {tooltip}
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
