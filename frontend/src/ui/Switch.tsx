import React from 'react';
import * as SwitchPrimitive from '@radix-ui/react-switch';
import { cn } from '@/lib/utils';

export interface SwitchProps
  extends React.ComponentPropsWithoutRef<typeof SwitchPrimitive.Root> {
  activeColor?: 'brand' | 'success';
}

export const Switch = React.forwardRef<
  React.ComponentRef<typeof SwitchPrimitive.Root>,
  SwitchProps
>(({ className, activeColor = 'brand', ...props }, ref) => {
  return (
    <SwitchPrimitive.Root
      ref={ref}
      className={cn(
        'peer group inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 bg-switch-off aria-checked:bg-brand select-none',
        activeColor === 'success' && 'aria-checked:bg-success',
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none flex items-center justify-center h-5 w-5 rounded-full bg-surface shadow-xs ring-0 transition-transform translate-x-0 group-aria-checked:translate-x-5'
        )}
      >
        {/* Subtle gray ring in the center of the thumb when switch is off */}
        <span
          className="w-1.5 h-1.5 rounded-full border border-neutral-400 group-aria-checked:hidden shrink-0"
          aria-hidden="true"
        />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  );
});
Switch.displayName = SwitchPrimitive.Root.displayName;
