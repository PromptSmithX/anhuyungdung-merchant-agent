import { useEffect, useState, type RefObject } from 'react';

export type MoniTrackedVariant = 'avatar' | 'floating';

interface TrackedEntry {
  element: HTMLElement | SVGSVGElement;
  getVariant: () => MoniTrackedVariant;
  getExpression: () => string;
  currentYaw: number;
  currentPitch: number;
}

const MAX_PUPIL_X = 2.1;
const MAX_PUPIL_Y = 1.6;
const MAX_YAW_DEG = 62;
const MAX_PITCH_DEG = 16;
const IDLE_TIMEOUT_MS = 2800;

const subscribers = new Set<TrackedEntry>();

let pointerX = 0;
let pointerY = 0;
let lastMoveTs = 0;
let dirty = false;
let rafId: number | null = null;
let listenersAttached = false;

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => prefersReducedMotion());

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mql.matches);
    if (typeof mql.addEventListener !== 'function') {
      return;
    }
    const onChange = (event: MediaQueryListEvent) => {
      setReduced(event.matches);
    };
    mql.addEventListener('change', onChange);
    return () => {
      mql.removeEventListener('change', onChange);
    };
  }, []);

  return reduced;
}

export function clampPupilOffset(dx: number, dy: number): { px: number; py: number } {
  if (dx === 0 && dy === 0) {
    return { px: 0, py: 0 };
  }
  const dist = Math.hypot(dx, dy) || 1;
  const px = Math.max(-MAX_PUPIL_X, Math.min(MAX_PUPIL_X, (dx / dist) * MAX_PUPIL_X));
  const py = Math.max(-MAX_PUPIL_Y, Math.min(MAX_PUPIL_Y, (dy / dist) * MAX_PUPIL_Y));
  return { px, py };
}

export function clampFloatingAngles(dx: number, dy: number): { yawDeg: number; pitchDeg: number } {
  const normX = Math.max(-1, Math.min(1, dx / 220));
  const yawDeg = normX * MAX_YAW_DEG;
  const pitchDeg = Math.max(-MAX_PITCH_DEG, Math.min(MAX_PITCH_DEG, dy / 18));
  return { yawDeg, pitchDeg };
}

function updatePupils(host: Element, dx: number, dy: number): void {
  const { px, py } = clampPupilOffset(dx, dy);
  const transform = `translate(${px.toFixed(2)}px, ${py.toFixed(2)}px)`;
  host.querySelectorAll<SVGElement>('.moni-pupil').forEach((pupil) => {
    pupil.style.transform = transform;
  });
}

function updateFloatingBody(
  host: Element,
  yawDeg: number,
  pitchDeg: number,
  expression: string
): void {
  const face = host.querySelector<SVGGElement>('.moni-face-group');
  if (!face) return;

  const wingL = host.querySelector<SVGGElement>('.moni-wing-left');
  const wingR = host.querySelector<SVGGElement>('.moni-wing-right');
  const crest = host.querySelector<SVGGElement>('.moni-crest-group');

  const clampedYaw = Math.max(-MAX_YAW_DEG, Math.min(MAX_YAW_DEG, yawDeg));
  const rad = (clampedYaw * Math.PI) / 180;
  const sinY = Math.sin(rad);
  const cosY = Math.cos(rad);

  const tx = sinY * 14;
  const ty = Math.max(-4, Math.min(4, pitchDeg * 0.25));
  const scaleX = Math.max(0.48, cosY);

  face.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scaleX(${scaleX.toFixed(3)})`;
  face.style.opacity = '1';

  if (crest) {
    crest.style.transform = `translate(${(sinY * -6).toFixed(2)}px, ${(ty * 0.4).toFixed(2)}px)`;
  }

  if (wingL) {
    const wlScale = 0.75 + 0.25 * (1 - sinY);
    wingL.style.transform = `translateX(${(sinY * -4).toFixed(2)}px) scaleX(${wlScale.toFixed(2)})`;
  }

  if (wingR && expression !== 'thinking') {
    const wrScale = 0.75 + 0.25 * (1 + sinY);
    wingR.style.transform = `translateX(${(sinY * -4).toFixed(2)}px) scaleX(${wrScale.toFixed(2)})`;
  }
}

function resetHostTransforms(host: Element, expression: string): void {
  host.querySelectorAll<SVGElement>('.moni-pupil').forEach((pupil) => {
    pupil.style.transform = '';
  });
  const face = host.querySelector<SVGGElement>('.moni-face-group');
  if (face) face.style.transform = '';
  const crest = host.querySelector<SVGGElement>('.moni-crest-group');
  if (crest) crest.style.transform = '';
  const wingL = host.querySelector<SVGGElement>('.moni-wing-left');
  if (wingL) wingL.style.transform = '';
  const wingR = host.querySelector<SVGGElement>('.moni-wing-right');
  if (wingR && expression !== 'thinking') wingR.style.transform = '';
}

function recordPointer(x: number, y: number): void {
  pointerX = x;
  pointerY = y;
  lastMoveTs = Date.now();
  dirty = true;
}

function handlePointerMove(event: PointerEvent): void {
  recordPointer(event.clientX, event.clientY);
}

function handleTouchStart(event: TouchEvent): void {
  const touch = event.touches?.[0];
  if (touch) {
    recordPointer(touch.clientX, touch.clientY);
  }
}

function tick(): void {
  if (subscribers.size === 0) {
    rafId = null;
    return;
  }

  const now = Date.now();
  const isIdle = lastMoveTs === 0 || now - lastMoveTs > IDLE_TIMEOUT_MS;

  subscribers.forEach((entry) => {
    const rect = entry.element.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = pointerX - cx;
    const dy = pointerY - cy;

    if (entry.getVariant() === 'floating') {
      let targetYaw = 0;
      let targetPitch = 0;
      if (!isIdle) {
        const clamped = clampFloatingAngles(dx, dy);
        targetYaw = clamped.yawDeg;
        targetPitch = clamped.pitchDeg;
      }
      entry.currentYaw += (targetYaw - entry.currentYaw) * 0.14;
      entry.currentPitch += (targetPitch - entry.currentPitch) * 0.14;
      updateFloatingBody(entry.element, entry.currentYaw, entry.currentPitch, entry.getExpression());
      updatePupils(entry.element, isIdle ? 0 : dx, isIdle ? 0 : dy);
    } else if (dirty || isIdle) {
      updatePupils(entry.element, isIdle ? 0 : dx, isIdle ? 0 : dy);
    }
  });

  if (isIdle) {
    dirty = false;
  }

  rafId = window.requestAnimationFrame(tick);
}

function ensureStoreActive(): void {
  if (typeof window === 'undefined') return;
  if (!listenersAttached) {
    pointerX = window.innerWidth * 0.5;
    pointerY = window.innerHeight * 0.5;
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    listenersAttached = true;
  }
  if (rafId === null) {
    rafId = window.requestAnimationFrame(tick);
  }
}

function teardownStoreIfEmpty(): void {
  if (subscribers.size > 0 || typeof window === 'undefined') return;
  if (listenersAttached) {
    window.removeEventListener('pointermove', handlePointerMove);
    window.removeEventListener('touchstart', handleTouchStart);
    listenersAttached = false;
  }
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastMoveTs = 0;
  dirty = false;
}

/**
 * Subscribe a mounted mascot element to the single shared pointer-tracking
 * listener + rAF loop. Disabled automatically when `enabled` is false or
 * `prefers-reduced-motion: reduce` matches.
 */
export function useMoniPointer(
  elementRef: RefObject<HTMLElement | SVGSVGElement | null>,
  options: {
    enabled: boolean;
    variant: MoniTrackedVariant;
    expression: string;
    reducedMotion: boolean;
  }
): void {
  const { enabled, variant, expression, reducedMotion } = options;

  useEffect(() => {
    const el = elementRef.current;
    if (!el || !enabled || reducedMotion) {
      if (el) resetHostTransforms(el, expression);
      return;
    }

    const entry: TrackedEntry = {
      element: el,
      getVariant: () => variant,
      getExpression: () => expression,
      currentYaw: 0,
      currentPitch: 0,
    };

    subscribers.add(entry);
    ensureStoreActive();

    return () => {
      subscribers.delete(entry);
      resetHostTransforms(el, expression);
      teardownStoreIfEmpty();
    };
  }, [elementRef, enabled, variant, expression, reducedMotion]);
}

export function getMoniPointerSubscriberCountForTests(): number {
  return subscribers.size;
}
