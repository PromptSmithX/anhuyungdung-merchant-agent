import { useCallback, useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export interface InlineToastState {
  message: string;
  id: number;
}

/**
 * Toast nhẹ đặt TRONG khung điện thoại (absolute, không dùng `fixed`).
 * Dùng: const { toast, node } = useInlineToast(); đặt {node} trong vùng `relative` của màn hình.
 */
export function useInlineToast(duration = 2000) {
  const [state, setState] = useState<InlineToastState | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    []
  );

  const toast = useCallback(
    (message: string) => {
      if (timer.current) clearTimeout(timer.current);
      setState((prev) => ({ message, id: (prev?.id ?? 0) + 1 }));
      timer.current = setTimeout(() => setState(null), duration);
    },
    [duration]
  );

  const comingSoon = useCallback(
    (label?: string) => toast(label ? `${label}: Sắp ra mắt` : 'Sắp ra mắt'),
    [toast]
  );

  const node = <InlineToast message={state?.message ?? null} />;
  return { toast, comingSoon, node };
}

export function InlineToast({ message, className }: { message: string | null; className?: string }) {
  if (!message) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'absolute left-1/2 -translate-x-1/2 top-28 z-50 max-w-80 px-4 py-2.5 rounded-full',
        'bg-text/90 text-white text-body font-medium text-center shadow-card pointer-events-none',
        className
      )}
    >
      {message}
    </div>
  );
}

export default InlineToast;
