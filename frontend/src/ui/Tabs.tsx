import React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import { cn } from '@/lib/utils';

export interface TabsProps
  extends React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root> {
  variant?: 'underline' | 'folder';
}

interface TabsContextValue {
  variant: 'underline' | 'folder';
  activeValue?: string;
  setActiveValue?: (val: string) => void;
}

const TabsContext = React.createContext<TabsContextValue>({
  variant: 'underline',
});

export const Tabs = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Root>,
  TabsProps
>(({ className, variant = 'underline', defaultValue, value, onValueChange, children, ...props }, ref) => {
  const [internalVal, setInternalVal] = React.useState(defaultValue || '');
  const activeValue = value !== undefined ? value : internalVal;

  const handleValueChange = (val: string) => {
    setInternalVal(val);
    onValueChange?.(val);
  };

  return (
    <TabsContext.Provider value={{ variant, activeValue, setActiveValue: handleValueChange }}>
      <TabsPrimitive.Root
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        onValueChange={handleValueChange}
        className={cn('w-full flex flex-col', className)}
        {...props}
      >
        {children}
      </TabsPrimitive.Root>
    </TabsContext.Provider>
  );
});
Tabs.displayName = TabsPrimitive.Root.displayName;

export const TabsList = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.List>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => {
  const { variant } = React.useContext(TabsContext);

  const variants = {
    underline: 'flex border-b border-border bg-transparent gap-6 px-2',
    folder:
      'relative flex w-full bg-border/40 p-0 rounded-t-lg items-end h-12 overflow-visible select-none',
  };

  return (
    <TabsPrimitive.List
      ref={ref}
      className={cn(variants[variant], className)}
      {...props}
    />
  );
});
TabsList.displayName = TabsPrimitive.List.displayName;

export const TabsTrigger = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger> & {
    icon?: React.ReactNode;
    position?: 'left' | 'right';
  }
>(({ className, icon, position = 'left', children, ...props }, ref) => {
  const { variant, activeValue } = React.useContext(TabsContext);
  const isActive = activeValue !== undefined && activeValue === props.value;

  if (variant === 'folder') {
    return (
      <TabsPrimitive.Trigger
        ref={ref}
        className={cn(
          'relative flex-1 flex items-center justify-center gap-2 transition-all cursor-pointer focus-visible:outline-none select-none',
          isActive
            ? 'h-12 bg-surface text-brand z-10 shadow-xs'
            : 'h-10.5 bg-border/40 text-text hover:text-brand z-0',
          position === 'left' ? 'rounded-tl-lg' : 'rounded-tr-lg',
          className
        )}
        {...props}
      >
        {/* SVG S-curve wave on transition edge */}
        {isActive && position === 'left' && (
          <svg
            viewBox="0 0 20 48"
            className="absolute -right-4 top-0 w-4 h-12 pointer-events-none fill-surface z-20"
            aria-hidden="true"
          >
            <path d="M 0 0 C 8 0, 12 4, 16 8 L 20 48 L 0 48 Z" />
          </svg>
        )}
        {isActive && position === 'right' && (
          <svg
            viewBox="0 0 20 48"
            className="absolute -left-4 top-0 w-4 h-12 pointer-events-none fill-surface z-20"
            aria-hidden="true"
          >
            <path d="M 20 0 C 12 0, 8 4, 4 8 L 0 48 L 20 48 Z" />
          </svg>
        )}

        {/* Icon container */}
        {icon && (
          <span
            className={cn(
              'w-7 h-7 rounded-md flex items-center justify-center shrink-0 transition-colors',
              isActive
                ? 'bg-brand-soft text-brand'
                : 'border border-border/80 bg-surface/80 text-text-muted'
            )}
          >
            {icon}
          </span>
        )}

        <span
          className={cn(
            'truncate text-title leading-tight',
            isActive ? 'font-semibold text-brand' : 'font-normal text-text'
          )}
        >
          {children}
        </span>
      </TabsPrimitive.Trigger>
    );
  }

  return (
    <TabsPrimitive.Trigger
      ref={ref}
      className={cn(
        'relative flex items-center justify-center gap-1.5 py-3 text-body font-medium text-text-muted transition-colors hover:text-text focus-visible:outline-none cursor-pointer aria-selected:text-brand aria-selected:font-bold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-transparent aria-selected:after:bg-brand select-none',
        className
      )}
      {...props}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span className="truncate">{children}</span>
    </TabsPrimitive.Trigger>
  );
});
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = React.forwardRef<
  React.ComponentRef<typeof TabsPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => {
  const { variant } = React.useContext(TabsContext);

  return (
    <TabsPrimitive.Content
      ref={ref}
      className={cn(
        'focus-visible:outline-none',
        variant === 'folder' &&
          'bg-surface rounded-b-lg p-4 shadow-card border-x border-b border-border/40',
        variant === 'underline' && 'py-3',
        className
      )}
      {...props}
    />
  );
});
TabsContent.displayName = TabsPrimitive.Content.displayName;
