import { useCallback, useEffect, useState } from 'react';

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Presentation-only progressive reveal for fresh live assistant replies.
 * Never enabled for history replay or when prefers-reduced-motion is active.
 */
export function useTypingReveal(fullText: string, enabled: boolean) {
  const shouldAnimate = enabled && fullText.length > 0 && !prefersReducedMotion();
  const [visibleCount, setVisibleCount] = useState<number>(() =>
    shouldAnimate ? Math.min(8, fullText.length) : fullText.length
  );

  useEffect(() => {
    if (!shouldAnimate) {
      setVisibleCount(fullText.length);
      return;
    }

    setVisibleCount((prev) => (prev >= fullText.length ? fullText.length : Math.min(8, fullText.length)));

    const step = Math.max(4, Math.ceil(fullText.length / 22));
    const timer = window.setInterval(() => {
      setVisibleCount((prev) => {
        if (prev + step >= fullText.length) {
          window.clearInterval(timer);
          return fullText.length;
        }
        return prev + step;
      });
    }, 18);

    return () => {
      window.clearInterval(timer);
    };
  }, [fullText, shouldAnimate]);

  const skip = useCallback(() => {
    setVisibleCount(fullText.length);
  }, [fullText.length]);

  const isRevealing = shouldAnimate && visibleCount < fullText.length;

  return {
    displayedText: visibleCount >= fullText.length ? fullText : fullText.slice(0, visibleCount),
    isRevealing,
    skip,
  };
}
