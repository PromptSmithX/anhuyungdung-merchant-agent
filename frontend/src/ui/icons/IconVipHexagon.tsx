import type { IconProps } from './types';

/**
 * Huy hiệu hạng VIP Club (nhan_tien/4): lục giác viền hồng phấn có vát cạnh, mặt hồng đậm dần
 * và khối lập phương trắng-hồng ở giữa.
 */
export function IconVipHexagon({ size = 40, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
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
        <linearGradient id="vip-hex-rim" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-white)" />
          <stop offset="1" stopColor="var(--icon-pink-soft)" />
        </linearGradient>
        <linearGradient id="vip-hex-face" x1="10" y1="8" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-glow)" />
          <stop offset="1" stopColor="var(--icon-brand)" />
        </linearGradient>
        <linearGradient id="vip-cube-right" x1="34" y1="18" x2="24" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-pink-light)" />
          <stop offset="1" stopColor="var(--icon-pink-glow)" />
        </linearGradient>
      </defs>
      {/* Viền ngoài + vát cạnh */}
      <polygon points="24,1.5 45,13 45,35 24,46.5 3,35 3,13" fill="url(#vip-hex-rim)" stroke="var(--icon-pink-glow)" strokeWidth={1.2} />
      <polygon points="24,5 41.5,14.8 41.5,33.2 24,43 6.5,33.2 6.5,14.8" fill="var(--icon-pink-soft)" />
      <polygon points="24,8 38.5,16.4 38.5,31.6 24,40 9.5,31.6 9.5,16.4" fill="url(#vip-hex-face)" />
      {/* Khối lập phương nổi */}
      <polygon points="24,14 34,19.5 24,25 14,19.5" fill="var(--icon-white)" />
      <polygon points="14,19.5 24,25 24,36 14,30.5" fill="var(--icon-pink-light)" />
      <polygon points="24,25 34,19.5 34,30.5 24,36" fill="url(#vip-cube-right)" />
      <polyline points="14,19.5 24,25 34,19.5" stroke="var(--icon-brand)" strokeWidth={0.8} strokeOpacity={0.6} />
    </svg>
  );
}
