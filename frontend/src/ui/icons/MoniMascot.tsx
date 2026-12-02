import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { useMoniPointer, useReducedMotion } from '@/ui/hooks/useMoniPointer';

export const MONI_EXPRESSIONS = [
  'happy',
  'smile',
  'excited',
  'wink',
  'curious',
  'thinking',
  'surprised',
] as const;

export type MoniExpression = (typeof MONI_EXPRESSIONS)[number];

const CYCLE_SEQUENCE: readonly MoniExpression[] = ['happy', 'smile', 'wink', 'excited'];
const CYCLE_INTERVAL_MS = 3000;
const ACCENT_MIN_SIZE = 32;

export interface MoniMascotProps {
  expression?: MoniExpression;
  size?: number;
  variant?: 'avatar' | 'floating';
  cycle?: boolean;
  track?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-hidden'?: boolean;
}

function ExpressionAccent({
  expression,
  show,
}: {
  expression: MoniExpression;
  show: boolean;
}) {
  if (!show || expression === 'smile') {
    return null;
  }

  switch (expression) {
    case 'happy':
      return (
        <g
          className="moni-accent-happy"
          stroke="var(--moni-accent-pink)"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <line x1="76" y1="18" x2="81" y2="9" />
          <line x1="83" y1="22" x2="91" y2="15" />
          <line x1="86" y1="28" x2="94" y2="26" />
        </g>
      );

    case 'excited':
      return (
        <g
          className="moni-accent-excited"
          stroke="var(--moni-accent-yellow)"
          strokeWidth="2.6"
          strokeLinecap="round"
        >
          <line x1="76" y1="18" x2="81" y2="9" />
          <line x1="83" y1="22" x2="91" y2="15" />
          <line x1="86" y1="28" x2="94" y2="26" />
        </g>
      );

    case 'wink':
      return (
        <g className="moni-accent-wink" fill="var(--moni-accent-yellow)">
          <path d="M 85 8 L 87.2 13.8 L 93 16 L 87.2 18.2 L 85 24 L 82.8 18.2 L 77 16 L 82.8 13.8 Z" />
          <circle cx="76" cy="24" r="1.6" />
        </g>
      );

    case 'curious':
      return (
        <g
          className="moni-accent-curious"
          fill="none"
          stroke="var(--moni-accent-purple)"
          strokeWidth="2.5"
          strokeLinecap="round"
        >
          <path d="M 80 12 C 80 8.5, 87 8.5, 87 12.5 C 87 15, 83.5 16, 83.5 18.5" />
          <circle cx="83.5" cy="23" r="1.3" fill="var(--moni-accent-purple)" stroke="none" />
        </g>
      );

    case 'thinking':
      return (
        <g className="moni-accent-thinking">
          <ellipse
            cx="84"
            cy="15"
            rx="10"
            ry="6.5"
            fill="var(--moni-accent-surface)"
            stroke="var(--moni-accent-lavender)"
            strokeWidth="1.6"
          />
          <circle cx="75" cy="23.5" r="1.8" fill="var(--moni-accent-surface)" stroke="var(--moni-accent-lavender)" strokeWidth="1.2" />
          <circle cx="79.5" cy="15" r="1.2" fill="var(--moni-accent-purple)" />
          <circle cx="84" cy="15" r="1.2" fill="var(--moni-accent-purple)" />
          <circle cx="88.5" cy="15" r="1.2" fill="var(--moni-accent-purple)" />
        </g>
      );

    case 'surprised':
      return (
        <g
          className="moni-accent-surprised"
          stroke="var(--moni-accent-pink)"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <line x1="79" y1="9" x2="77.5" y2="17" />
          <circle cx="77" cy="21.5" r="1.2" fill="var(--moni-accent-pink)" stroke="none" />
          <line x1="87" y1="11" x2="85.5" y2="19" />
          <circle cx="85" cy="23.5" r="1.2" fill="var(--moni-accent-pink)" stroke="none" />
        </g>
      );
  }
}

export function MoniMascot({
  expression = 'happy',
  size = 40,
  variant = 'avatar',
  cycle = false,
  track = false,
  className,
  'aria-label': ariaLabel,
  'aria-hidden': ariaHidden,
}: MoniMascotProps) {
  const rawId = useId();
  const uid = rawId.replace(/:/g, '');
  const hostRef = useRef<HTMLSpanElement | null>(null);
  const reducedMotion = useReducedMotion();

  const [cycledExpression, setCycledExpression] = useState<MoniExpression>(expression);

  useEffect(() => {
    setCycledExpression(expression);
  }, [expression]);

  useEffect(() => {
    if (!cycle || reducedMotion) {
      return;
    }
    let idx = Math.max(0, CYCLE_SEQUENCE.indexOf(expression));
    const timer = window.setInterval(() => {
      idx = (idx + 1) % CYCLE_SEQUENCE.length;
      setCycledExpression(CYCLE_SEQUENCE[idx]);
    }, CYCLE_INTERVAL_MS);

    return () => {
      window.clearInterval(timer);
    };
  }, [cycle, expression, reducedMotion]);

  const activeExpression: MoniExpression = cycle && !reducedMotion ? cycledExpression : expression;

  useMoniPointer(hostRef, {
    enabled: track,
    variant,
    expression: activeExpression,
    reducedMotion,
  });

  const bodyGradId = `${uid}-body`;
  const crestGradId = `${uid}-crest`;
  const faceGradId = `${uid}-face`;
  const wingGradId = `${uid}-wing`;
  const eyeGradId = `${uid}-eye`;

  const isFloating = variant === 'floating';
  const showOpenEyes =
    activeExpression === 'happy' ||
    activeExpression === 'wink' ||
    activeExpression === 'curious' ||
    activeExpression === 'thinking' ||
    activeExpression === 'surprised';
  const showRightOpenEye = activeExpression !== 'wink';
  const showHappyMouth =
    activeExpression === 'happy' ||
    activeExpression === 'smile' ||
    activeExpression === 'excited' ||
    activeExpression === 'wink';

  const a11yProps = ariaHidden
    ? { 'aria-hidden': true as const }
    : { role: 'img' as const, 'aria-label': ariaLabel ?? 'Moni' };

  return (
    <span
      ref={hostRef}
      data-expression={activeExpression}
      data-variant={variant}
      data-reduced-motion={reducedMotion ? 'true' : undefined}
      className={cn(
        'inline-flex items-center justify-center shrink-0 select-none',
        isFloating && !reducedMotion && 'moni-float-bob',
        className
      )}
      style={{ width: size, height: size }}
      {...a11yProps}
    >
      <svg
        viewBox="0 0 100 100"
        width={size}
        height={size}
        className="w-full h-full overflow-visible select-none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id={bodyGradId} cx="58%" cy="24%" r="76%">
            <stop offset="0%" stopColor="var(--moni-body-0)" />
            <stop offset="42%" stopColor="var(--moni-body-1)" />
            <stop offset="74%" stopColor="var(--moni-body-2)" />
            <stop offset="100%" stopColor="var(--moni-body-3)" />
          </radialGradient>
          <linearGradient id={crestGradId} x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="var(--moni-crest-0)" />
            <stop offset="100%" stopColor="var(--moni-crest-1)" />
          </linearGradient>
          <linearGradient id={faceGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--moni-face-0)" />
            <stop offset="100%" stopColor="var(--moni-face-1)" />
          </linearGradient>
          <linearGradient id={wingGradId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="var(--moni-wing-0)" />
            <stop offset="100%" stopColor="var(--moni-wing-1)" />
          </linearGradient>
          <linearGradient id={eyeGradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="var(--moni-eye-0)" />
            <stop offset="100%" stopColor="var(--moni-eye-1)" />
          </linearGradient>
        </defs>

        {isFloating && (
          <ellipse
            className="moni-float-shadow"
            cx="50"
            cy="92"
            rx="22"
            ry="4.5"
            fill="var(--moni-float-shadow)"
          />
        )}

        <g className="moni-body-group">
          {/* Left Wing */}
          <g className="moni-wing-left" style={{ transformOrigin: '20px 56px' }}>
            <path
              d="M 22 52 C 9 41, 3 49, 13 56 C 6 58, 9 65, 22 61 Z"
              fill={`url(#${wingGradId})`}
              stroke="var(--moni-wing-stroke)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>

          {/* Right Wing (tucks toward chin when thinking) */}
          <g
            className="moni-wing-right"
            style={
              activeExpression === 'thinking'
                ? {
                    transformOrigin: '80px 56px',
                    transform: 'translate(-19px, 12px) rotate(-32deg) scale(0.92)',
                  }
                : { transformOrigin: '80px 56px' }
            }
          >
            <path
              d="M 78 52 C 91 41, 97 49, 87 56 C 94 58, 91 65, 78 61 Z"
              fill={`url(#${wingGradId})`}
              stroke="var(--moni-wing-stroke)"
              strokeWidth="1"
              strokeLinejoin="round"
            />
          </g>

          {/* Top Flame-like Tuft / Crest */}
          <g className="moni-crest-group" style={{ transformOrigin: '44px 22px' }}>
            <path
              d="M 31 27 C 28 19, 31 11, 38 9 C 36 13, 39 17, 48 20 Z"
              fill={`url(#${crestGradId})`}
            />
            <path
              d="M 38 24 C 36 16, 40 12, 46 13 C 44 16, 48 19, 56 21 Z"
              fill={`url(#${bodyGradId})`}
            />
          </g>

          {/* Spherical 3D Body */}
          <circle cx="50" cy="54" r="34" fill={`url(#${bodyGradId})`} />

          {/* Soft Specular Highlight */}
          <ellipse
            cx="62"
            cy="31"
            rx="13"
            ry="6"
            transform="rotate(-22 62 31)"
            fill="var(--moni-specular)"
          />

          {/* Faceplate */}
          <g className="moni-face-group" style={{ transformOrigin: '50px 55px' }}>
            <ellipse cx="50" cy="55" rx="25" ry="22.5" fill={`url(#${faceGradId})`} />

            {/* Pink Blush Marks */}
            <g stroke="var(--moni-cheek)" strokeWidth="2.1" strokeLinecap="round" opacity="0.85">
              <line x1="30" y1="62" x2="32.5" y2="59" />
              <line x1="33.5" y1="62.5" x2="36" y2="59.5" />
              <line x1="64" y1="59.5" x2="66.5" y2="62.5" />
              <line x1="67.5" y1="59" x2="70" y2="62" />
            </g>

            {/* Open Glossy Eyes (happy, wink-left, curious, thinking, surprised) */}
            {showOpenEyes && (
              <g className={cn('moni-eyes-open', !reducedMotion && 'moni-eye-blink')}>
                <g className="moni-eye-left">
                  <ellipse cx="40.5" cy="51.5" rx="4.2" ry="6.2" fill={`url(#${eyeGradId})`} />
                  <circle className="moni-pupil" cx="41.5" cy="49.3" r="1.8" fill="var(--moni-pupil)" />
                  <circle className="moni-pupil-sm" cx="39.4" cy="53.7" r="0.9" fill="var(--moni-pupil-sm)" />
                </g>
                {showRightOpenEye && (
                  <g className="moni-eye-right">
                    <ellipse cx="59.5" cy="51.5" rx="4.2" ry="6.2" fill={`url(#${eyeGradId})`} />
                    <circle className="moni-pupil" cx="60.5" cy="49.3" r="1.8" fill="var(--moni-pupil)" />
                    <circle className="moni-pupil-sm" cx="58.4" cy="53.7" r="0.9" fill="var(--moni-pupil-sm)" />
                  </g>
                )}
              </g>
            )}

            {/* Smile Arc Eyes */}
            {activeExpression === 'smile' && (
              <g
                className="moni-eyes-happy"
                stroke="var(--moni-eye-0)"
                strokeWidth="2.6"
                strokeLinecap="round"
                fill="none"
              >
                <path d="M 36 53 Q 40.5 47 45 53" />
                <path d="M 55 53 Q 59.5 47 64 53" />
              </g>
            )}

            {/* Excited > < Eyes */}
            {activeExpression === 'excited' && (
              <g
                className="moni-eyes-excited"
                stroke="var(--moni-eye-0)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d="M 36 48 L 43 52 L 36 56" />
                <path d="M 64 48 L 57 52 L 64 56" />
              </g>
            )}

            {/* Wink Right Eye */}
            {activeExpression === 'wink' && (
              <g
                className="moni-eye-wink-right"
                stroke="var(--moni-eye-0)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              >
                <path d="M 64 49 L 57 52.5 L 64 56" />
              </g>
            )}

            {/* Thinking Brows */}
            {activeExpression === 'thinking' && (
              <g
                className="moni-brows-thinking"
                stroke="var(--moni-eye-0)"
                strokeWidth="1.9"
                strokeLinecap="round"
              >
                <line x1="36" y1="43" x2="44" y2="44.8" />
                <line x1="56" y1="44.8" x2="64" y2="43" />
              </g>
            )}

            {/* Mouth Variants */}
            {showHappyMouth && (
              <path
                className="moni-mouth-happy"
                d="M 44 61 Q 50 68.5 56 61 Z"
                fill="var(--moni-mouth-fill)"
                stroke="var(--moni-mouth-stroke)"
                strokeWidth="1"
                strokeLinejoin="round"
              />
            )}

            {activeExpression === 'curious' && (
              <circle
                className="moni-mouth-curious"
                cx="50"
                cy="63"
                r="2.2"
                fill="var(--moni-mouth-fill)"
              />
            )}

            {activeExpression === 'thinking' && (
              <path
                className="moni-mouth-thinking"
                d="M 47 63 Q 50 61.5 53 63"
                fill="none"
                stroke="var(--moni-mouth-line)"
                strokeWidth="1.9"
                strokeLinecap="round"
              />
            )}

            {activeExpression === 'surprised' && (
              <ellipse
                className="moni-mouth-surprised"
                cx="50"
                cy="63.5"
                rx="2.8"
                ry="3.6"
                fill="var(--moni-mouth-fill)"
              />
            )}
          </g>
        </g>

        <ExpressionAccent expression={activeExpression} show={size >= ACCENT_MIN_SIZE} />
      </svg>
    </span>
  );
}

export default MoniMascot;
