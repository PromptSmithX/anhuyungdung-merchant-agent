import type { IconProps } from './types';

export function IconMomoLogo({ size = 32, className = '', title, variant = 'square', ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const mono = variant === 'outline' || variant === 'wordmark';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Background container per variant */}
      {variant === 'round' ? (
        <circle
          cx={24}
          cy={24}
          r={22.5}
          fill="var(--icon-brand-strong)"
          stroke="var(--icon-white)"
          strokeWidth={2.5}
        />
      ) : variant === 'wordmark' ? null : variant === 'outline' ? (
        <rect
          x={1.5}
          y={1.5}
          width={45}
          height={45}
          rx={11}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.4}
        />
      ) : (
        <rect width={48} height={48} rx={12} fill="var(--icon-brand-strong)" />
      )}

      {/* Top line "mo" */}
      {/* 'm': 2 equal round arches, 3 straight stems with flat base */}
      <path
        d="M7.5 22.5V13.5C7.5 9.5 9.5 7 11.5 7S15.5 9.5 15.5 13.5V22.5M15.5 13.5C15.5 9.5 17.5 7 19.5 7S23.5 9.5 23.5 13.5V22.5"
        stroke={mono ? 'currentColor' : 'var(--icon-white)'}
        strokeWidth={4.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* 'o': round circular ring */}
      <circle
        cx={35.5}
        cy={14.8}
        r={5.8}
        stroke={mono ? 'currentColor' : 'var(--icon-white)'}
        strokeWidth={4.4}
        fill="none"
      />

      {/* Bottom line "mo" */}
      {/* 'm': 2 equal round arches, 3 straight stems with flat base */}
      <path
        d="M7.5 41.5V32.5C7.5 28.5 9.5 26 11.5 26S15.5 28.5 15.5 32.5V41.5M15.5 32.5C15.5 28.5 17.5 26 19.5 26S23.5 28.5 23.5 32.5V41.5"
        stroke={mono ? 'currentColor' : 'var(--icon-white)'}
        strokeWidth={4.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* 'o': round circular ring */}
      <circle
        cx={35.5}
        cy={33.8}
        r={5.8}
        stroke={mono ? 'currentColor' : 'var(--icon-white)'}
        strokeWidth={4.4}
        fill="none"
      />
    </svg>
  );
}
