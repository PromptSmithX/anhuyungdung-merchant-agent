import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type MouseEvent,
  type ReactNode,
  type TouchEvent,
} from 'react';
import { cn } from '@/lib/utils';

export interface HorizontalBarScrollAreaProps {
  children: ReactNode;
  scrollTriggerKey?: string;
  className?: string;
}

const DRAG_THRESHOLD_PX = 4;

/**
 * Vùng cuộn ngang cho biểu đồ cột:
 * - Tự cuộn tới các cột mới nhất (bên phải) khi mount, đổi kỳ, hoặc khi màn hình hiển thị lại.
 * - Hỗ trợ kéo chuột để cuộn ngang mà không kích hoạt nhầm click chọn cột.
 * - Cô lập sự kiện cảm ứng để cuộn biểu đồ không kích hoạt vuốt chuyển slide của portlet.
 */
export function HorizontalBarScrollArea({
  children,
  scrollTriggerKey,
  className,
}: HorizontalBarScrollAreaProps) {
  const areaRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef({
    isDown: false,
    dragged: false,
    startX: 0,
    scrollStart: 0,
  });

  const scrollToNewest = useCallback(() => {
    const area = areaRef.current;
    if (!area) return;
    const prevBehavior = area.style.scrollBehavior;
    area.style.scrollBehavior = 'auto';
    area.scrollLeft = area.scrollWidth;
    area.style.scrollBehavior = prevBehavior;
  }, []);

  useLayoutEffect(() => {
    scrollToNewest();
  }, [scrollToNewest, scrollTriggerKey]);

  useEffect(() => {
    scrollToNewest();
    const rafId =
      typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame(scrollToNewest)
        : undefined;
    const timerId = window.setTimeout(scrollToNewest, 40);

    const handleVisible = () => {
      if (typeof document !== 'undefined' && document.hidden) return;
      scrollToNewest();
    };

    document.addEventListener('visibilitychange', handleVisible);
    window.addEventListener('pageshow', handleVisible);

    let observer: ResizeObserver | undefined;
    const area = areaRef.current;
    let prevWidth = area?.clientWidth ?? 0;
    if (area && typeof ResizeObserver === 'function') {
      observer = new ResizeObserver(() => {
        const nextWidth = area.clientWidth;
        if (prevWidth === 0 && nextWidth > 0) {
          scrollToNewest();
        }
        prevWidth = nextWidth;
      });
      observer.observe(area);
    }

    return () => {
      if (rafId !== undefined && typeof window.cancelAnimationFrame === 'function') {
        window.cancelAnimationFrame(rafId);
      }
      window.clearTimeout(timerId);
      document.removeEventListener('visibilitychange', handleVisible);
      window.removeEventListener('pageshow', handleVisible);
      observer?.disconnect();
    };
  }, [scrollToNewest, scrollTriggerKey]);

  useEffect(() => {
    const handleMouseMove = (e: globalThis.MouseEvent) => {
      const state = dragStateRef.current;
      const area = areaRef.current;
      if (!state.isDown || !area) return;
      const dx = e.clientX - state.startX;
      if (Math.abs(dx) > DRAG_THRESHOLD_PX) {
        state.dragged = true;
      }
      if (state.dragged) {
        area.scrollLeft = state.scrollStart - dx;
      }
    };

    const handleMouseUp = () => {
      const state = dragStateRef.current;
      if (!state.isDown) return;
      state.isDown = false;
      if (state.dragged) {
        window.setTimeout(() => {
          dragStateRef.current.dragged = false;
        }, 0);
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleMouseDown = (e: MouseEvent<HTMLDivElement>) => {
    const area = areaRef.current;
    if (!area) return;
    dragStateRef.current = {
      isDown: true,
      dragged: false,
      startX: e.clientX,
      scrollStart: area.scrollLeft,
    };
  };

  const handleClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (dragStateRef.current.dragged) {
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const stopTouchPropagation = (e: TouchEvent<HTMLDivElement>) => {
    e.stopPropagation();
  };

  return (
    <div
      ref={areaRef}
      data-chart-scroll="true"
      onMouseDown={handleMouseDown}
      onClickCapture={handleClickCapture}
      onTouchStart={stopTouchPropagation}
      onTouchMove={stopTouchPropagation}
      onTouchEnd={stopTouchPropagation}
      className={cn(
        'flex overflow-x-auto scrollbar-none relative z-10 cursor-grab active:cursor-grabbing',
        className
      )}
    >
      {children}
    </div>
  );
}

export default HorizontalBarScrollArea;
