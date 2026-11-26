import React from 'react';
import * as ToastPrimitive from '@radix-ui/react-toast';
import { cn } from '@/lib/utils';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';

export const ToastProvider = ToastPrimitive.Provider;
export const ToastViewport = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Viewport>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Viewport>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Viewport
    ref={ref}
    className={cn(
      'absolute top-0 left-0 right-0 z-50 flex w-full flex-col items-center px-4 outline-none gap-2 pointer-events-none',
      className
    )}
    {...props}
  />
));
ToastViewport.displayName = ToastPrimitive.Viewport.displayName;

export interface ToastProps
  extends React.ComponentPropsWithoutRef<typeof ToastPrimitive.Root> {
  variant?: 'default' | 'success' | 'danger' | 'brand' | 'dark';
  icon?: React.ReactNode;
}

export const Toast = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Root>,
  ToastProps
>(({ className, variant = 'default', icon, children, ...props }, ref) => {
  const variants = {
    default: 'bg-surface text-text border border-border shadow-card',
    dark: 'bg-text/90 text-surface backdrop-blur-xs border border-transparent shadow-card rounded-full py-2 px-4 w-auto max-w-full',
    brand: 'bg-brand text-brand-fg shadow-card border border-brand-strong/30',
    success: 'bg-surface text-text border border-success/40 shadow-card',
    danger: 'bg-surface text-text border border-danger/40 shadow-card',
  };

  const defaultIcons = {
    default: <Info className="w-5 h-5 text-text-muted" />,
    dark: null,
    brand: <Info className="w-5 h-5 text-white" />,
    success: <CheckCircle className="w-5 h-5 text-success" />,
    danger: <AlertCircle className="w-5 h-5 text-danger" />,
  };

  return (
    <ToastPrimitive.Root
      ref={ref}
      className={cn(
        'group pointer-events-auto relative flex w-full items-center justify-between space-x-3 overflow-hidden rounded-md p-3.5 shadow-lg transition-all select-none',
        variants[variant],
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3 min-w-0 flex-1">
        <span className="shrink-0 mt-0.5">{icon !== undefined ? icon : defaultIcons[variant]}</span>
        <div className="grid gap-0.5 min-w-0 flex-1">{children}</div>
      </div>
      <ToastPrimitive.Close className="shrink-0 rounded-full p-1 opacity-70 transition-opacity hover:opacity-100 focus:opacity-100 cursor-pointer">
        <X className="h-4 w-4 text-current" />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
});
Toast.displayName = ToastPrimitive.Root.displayName;

export const ToastTitle = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Title>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Title
    ref={ref}
    className={cn('text-body font-semibold leading-tight truncate', className)}
    {...props}
  />
));
ToastTitle.displayName = ToastPrimitive.Title.displayName;

export const ToastDescription = React.forwardRef<
  React.ComponentRef<typeof ToastPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof ToastPrimitive.Description>
>(({ className, ...props }, ref) => (
  <ToastPrimitive.Description
    ref={ref}
    className={cn('text-caption opacity-90 leading-normal', className)}
    {...props}
  />
));
ToastDescription.displayName = ToastPrimitive.Description.displayName;
