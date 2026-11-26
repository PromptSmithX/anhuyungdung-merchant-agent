import type { IconProps } from './types';

export function IconShieldSecurity({ size = 40, className = '', title, variant, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const soft = variant === 'soft';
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
      <defs>
        <linearGradient id="shield-3d-grad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-glow)" />
          <stop offset="0.4" stopColor="var(--icon-pink-vibrant)" />
          <stop offset="0.8" stopColor="var(--icon-brand)" />
          <stop offset="1" stopColor="var(--icon-brand-strong)" />
        </linearGradient>
        <linearGradient id="shield-rim-grad" x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-white)" stopOpacity={0.8} />
          <stop offset="1" stopColor="var(--icon-pink-soft)" stopOpacity={0.2} />
        </linearGradient>
        <linearGradient id="shield-soft-face" x1="38" y1="8" x2="12" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-white)" />
          <stop offset="1" stopColor="var(--icon-pink-soft)" />
        </linearGradient>
      </defs>
      {soft ? (
        <>
          {/* Khiên 3D kiểu nap_rut: viền hồng đậm lệch trái-dưới, mặt phấn nhạt, dấu tick hồng */}
          <path
            d="M23 5L7 11v14c0 11.5 6.8 20.2 16 23 9.2-2.8 16-11.5 16-23V11L23 5z"
            fill="var(--icon-pink-vibrant)"
          />
          <path
            d="M25 5.5L10 11.2v13.6c0 10.2 6 18 15 20.6 8.5-2.6 14-10.4 14-20.6V11.2L25 5.5z"
            fill="url(#shield-soft-face)"
          />
          <path
            d="M17 24.5l5.5 5.5 9.5-11"
            stroke="var(--icon-brand)"
            strokeWidth={4.6}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      ) : (
        <>
          {/* 3D Shield Body */}
          <path
            d="M24 4L8 10v14c0 11.5 6.8 20.2 16 23 9.2-2.8 16-11.5 16-23V10L24 4z"
            fill="url(#shield-3d-grad)"
          />
          {/* Rim highlight */}
          <path
            d="M24 6.5L10 11.8V24c0 10 5.8 17.8 14 20.4 8.2-2.6 14-10.4 14-20.4V11.8L24 6.5z"
            stroke="url(#shield-rim-grad)"
            strokeWidth={1.8}
            fill="none"
          />
          {/* 3D Embossed Checkmark in Center */}
          <path
            d="M17 24l5 5 10-11"
            stroke="var(--icon-white)"
            strokeWidth={4.2}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </>
      )}
    </svg>
  );
}
