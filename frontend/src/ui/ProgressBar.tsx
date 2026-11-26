import React from 'react';
import { cn } from '@/lib/utils';

export interface MilestoneItem {
  value: number;
  label: string;
  icon?: React.ReactNode;
}

export interface ProgressBarProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  max?: number;
  variant?: 'linear' | 'milestone';
  milestones?: MilestoneItem[];
  formatValue?: (val: number) => string;
}

function DefaultHexagon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn('w-5 h-5 fill-current drop-shadow-xs', className)}>
      <polygon points="12,2 21.5,7.5 21.5,18.5 12,23 2.5,18.5 2.5,7.5" />
    </svg>
  );
}

export function ProgressBar({
  className,
  value,
  max = 100,
  variant = 'linear',
  milestones = [],
  formatValue,
  ...props
}: ProgressBarProps) {
  const pct = Math.min(Math.max((value / max) * 100, 0), 100);

  if (variant === 'milestone') {
    return (
      <div className={cn('w-full flex flex-col pt-8 pb-3 select-none', className)} {...props}>
        {/* Track container */}
        <div className="relative w-full h-2 bg-border rounded-full flex items-center">
          {/* Active progress track */}
          <div
            className="absolute left-0 top-0 h-full bg-brand rounded-full transition-all duration-300"
            style={{ width: `${pct}%` }}
          />

          {/* Floating Bubble for current value pointing down (~6px radius) */}
          <div
            className="absolute -top-7 -translate-x-1/2 flex flex-col items-center pointer-events-none transition-all duration-300 z-30"
            style={{ left: `${pct}%` }}
          >
            <div className="px-2 py-0.5 rounded-md bg-accent text-white text-xs font-bold shadow-xs whitespace-nowrap">
              {formatValue ? formatValue(value) : `${value}đ`}
            </div>
            <div className="w-0 h-0 border-x-4 border-x-transparent border-t-4 border-t-accent -mt-0.5" />
          </div>

          {/* Milestones */}
          {milestones.map((m, idx) => {
            const mPct = max > 0 ? (m.value / max) * 100 : 0;
            const isReached = value >= m.value;
            const isZero = m.value === 0;

            return (
              <div
                key={idx}
                className="absolute -translate-x-1/2 flex flex-col items-center"
                style={{ left: `${mPct}%` }}
              >
                {/* Node icon: NO node at 0! */}
                {!isZero && (
                  <div
                    className={cn(
                      'absolute top-1/2 -translate-y-1/2 z-20 transition-colors flex items-center justify-center',
                      isReached ? 'text-accent' : 'text-neutral-300'
                    )}
                  >
                    {m.icon || <DefaultHexagon />}
                  </div>
                )}

                {/* Milestone label below (bold dark text, e.g. "0", "1tr", "7tr", "10tr") */}
                <span className="absolute top-4 text-xs font-bold text-text whitespace-nowrap leading-tight">
                  {m.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      className={cn('w-full h-2 bg-border rounded-full overflow-hidden select-none', className)}
      {...props}
    >
      <div
        className="h-full bg-brand rounded-full transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}
