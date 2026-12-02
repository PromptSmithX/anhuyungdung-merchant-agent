import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, cleanup } from '@testing-library/react';
import {
  clampFloatingAngles,
  clampPupilOffset,
  getMoniPointerSubscriberCountForTests,
} from '@/ui/hooks/useMoniPointer';
import { MONI_EXPRESSIONS, MoniMascot, type MoniExpression } from './MoniMascot';

function mockMatchMedia(reduced: boolean) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === '(prefers-reduced-motion: reduce)' ? reduced : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe('MoniMascot', () => {
  beforeEach(() => {
    mockMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders all 7 expressions with distinct face parts and data-expression', () => {
    const { container, rerender } = render(<MoniMascot expression="happy" size={40} />);

    const assertExpr = (
      expr: MoniExpression,
      expectedSelector: string,
      absentSelector?: string
    ) => {
      rerender(<MoniMascot expression={expr} size={40} />);
      const host = container.querySelector('[data-expression]');
      expect(host).toHaveAttribute('data-expression', expr);
      expect(container.querySelector(expectedSelector)).toBeInTheDocument();
      if (absentSelector) {
        expect(container.querySelector(absentSelector)).not.toBeInTheDocument();
      }
    };

    assertExpr('happy', '.moni-eyes-open', '.moni-eyes-happy');
    expect(container.querySelector('.moni-accent-happy')).toBeInTheDocument();

    assertExpr('smile', '.moni-eyes-happy', '.moni-eyes-open');
    expect(container.querySelector('.moni-accent-happy')).not.toBeInTheDocument();

    assertExpr('excited', '.moni-eyes-excited', '.moni-eyes-open');
    expect(container.querySelector('.moni-accent-excited')).toBeInTheDocument();

    assertExpr('wink', '.moni-eye-wink-right', '.moni-eye-right');
    expect(container.querySelector('.moni-eye-left')).toBeInTheDocument();
    expect(container.querySelector('.moni-accent-wink')).toBeInTheDocument();

    assertExpr('curious', '.moni-mouth-curious', '.moni-mouth-happy');
    expect(container.querySelector('.moni-accent-curious')).toBeInTheDocument();

    assertExpr('thinking', '.moni-brows-thinking', '.moni-mouth-happy');
    expect(container.querySelector('.moni-mouth-thinking')).toBeInTheDocument();
    expect(container.querySelector('.moni-accent-thinking')).toBeInTheDocument();
    const wingR = container.querySelector('.moni-wing-right') as SVGGElement | null;
    expect(wingR?.style.transform).toContain('translate(-19px, 12px)');

    assertExpr('surprised', '.moni-mouth-surprised', '.moni-mouth-happy');
    expect(container.querySelector('.moni-accent-surprised')).toBeInTheDocument();

    expect(MONI_EXPRESSIONS).toHaveLength(7);
  });

  it('hides expression accents below 32px size so small chat avatars stay clean', () => {
    const { container, rerender } = render(<MoniMascot expression="happy" size={28} />);
    expect(container.querySelector('.moni-accent-happy')).not.toBeInTheDocument();

    rerender(<MoniMascot expression="happy" size={32} />);
    expect(container.querySelector('.moni-accent-happy')).toBeInTheDocument();
  });

  it('generates unique SVG gradient ids for two mounted instances', () => {
    const { container } = render(
      <div>
        <MoniMascot expression="happy" />
        <MoniMascot expression="curious" />
      </div>
    );

    const gradients = Array.from(container.querySelectorAll('defs > radialGradient, defs > linearGradient'));
    const ids = gradients.map((g) => g.getAttribute('id'));
    expect(ids.length).toBe(10); // 5 gradients per instance
    expect(new Set(ids).size).toBe(10);
  });

  it('supports accessibility role="img" with default or custom aria-label, and aria-hidden when decorative', () => {
    const { rerender } = render(<MoniMascot />);
    expect(screen.getByRole('img', { name: 'Moni' })).toBeInTheDocument();

    rerender(<MoniMascot aria-label="Trợ lý Moni" />);
    expect(screen.getByRole('img', { name: 'Trợ lý Moni' })).toBeInTheDocument();

    const { container } = render(<MoniMascot aria-hidden />);
    const hiddenHost = container.querySelector('[aria-hidden="true"]');
    expect(hiddenHost).toBeInTheDocument();
    expect(hiddenHost).not.toHaveAttribute('role');
  });

  it('cycles expressions when cycle=true and motion is allowed', () => {
    vi.useFakeTimers();
    const { container } = render(<MoniMascot expression="happy" cycle />);
    const host = container.querySelector('[data-expression]')!;
    expect(host).toHaveAttribute('data-expression', 'happy');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(host).toHaveAttribute('data-expression', 'smile');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(host).toHaveAttribute('data-expression', 'wink');

    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(host).toHaveAttribute('data-expression', 'excited');
  });

  it('disables animation classes, expression cycling, and pointer tracking under prefers-reduced-motion', () => {
    mockMatchMedia(true);
    vi.useFakeTimers();

    const { container } = render(
      <MoniMascot expression="happy" variant="floating" cycle track />
    );

    const host = container.querySelector('[data-expression]')!;
    expect(host).not.toHaveClass('moni-float-bob');
    expect(container.querySelector('.moni-eyes-open')).not.toHaveClass('moni-eye-blink');
    expect(getMoniPointerSubscriberCountForTests()).toBe(0);

    act(() => {
      vi.advanceTimersByTime(9000);
    });
    expect(host).toHaveAttribute('data-expression', 'happy');
  });

  it('applies animation classes when motion is allowed and shares one pointer store across tracked mascots', () => {
    const addSpy = vi.spyOn(window, 'addEventListener');
    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {});

    const { container, unmount } = render(
      <div>
        <MoniMascot expression="happy" variant="floating" track />
        <MoniMascot expression="curious" variant="avatar" track />
      </div>
    );

    expect(container.querySelector('[data-variant="floating"]')).toHaveClass('moni-float-bob');
    expect(container.querySelectorAll('.moni-eye-blink')).toHaveLength(2);
    expect(getMoniPointerSubscriberCountForTests()).toBe(2);

    const pointerMoveListeners = addSpy.mock.calls.filter(([evt]) => evt === 'pointermove');
    expect(pointerMoveListeners).toHaveLength(1);

    // Simulate pointer moving far right & down -> pupils clamp to (+2.10px, +1.60px)
    window.dispatchEvent(
      new MouseEvent('pointermove', { clientX: 900, clientY: 900 }) as unknown as PointerEvent
    );
    const firstTick = rafCallbacks.shift();
    if (firstTick) firstTick(16);

    const pupils = Array.from(container.querySelectorAll<SVGCircleElement>('.moni-pupil'));
    expect(pupils.length).toBeGreaterThan(0);
    expect(pupils[0].style.transform).not.toBe('');

    unmount();
    expect(getMoniPointerSubscriberCountForTests()).toBe(0);
  });

  it('clamps pupil offsets and floating body yaw/pitch like the prototype', () => {
    expect(clampPupilOffset(0, 0)).toEqual({ px: 0, py: 0 });
    const farRight = clampPupilOffset(1000, 0);
    expect(farRight.px).toBeCloseTo(2.1);
    expect(farRight.py).toBeCloseTo(0);

    const clamped = clampFloatingAngles(1000, -1000);
    expect(clamped.yawDeg).toBe(62);
    expect(clamped.pitchDeg).toBe(-16);
  });
});
