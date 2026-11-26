import type { IconProps } from './types';

const PALETTE = {
  gold: {
    rim: 'var(--icon-gold-light)',
    face: 'var(--icon-gold-dark)',
    faceLight: 'var(--icon-gold-mid)',
    cube: 'var(--icon-white)',
    cubeSide: 'var(--icon-gold-light)',
    stroke: 'var(--icon-gold)',
  },
  silver: {
    rim: 'var(--icon-blue-soft)',
    face: 'var(--icon-silver)',
    faceLight: 'var(--icon-blue-soft)',
    cube: 'var(--icon-white)',
    cubeSide: 'var(--icon-blue-light)',
    stroke: 'var(--icon-silver)',
  },
  purple: {
    rim: 'var(--icon-purple-light)',
    face: 'var(--icon-purple)',
    faceLight: 'var(--icon-purple-light)',
    cube: 'var(--icon-white)',
    cubeSide: 'var(--icon-pink-soft)',
    stroke: 'var(--icon-purple-dark)',
  },
} as const;

/**
 * Mốc thưởng VIP (nhan_tien/4): huy hiệu lục giác vát cạnh 3 màu (vàng 1tr, bạc 7tr, tím 10tr)
 * chứa khối lập phương nhỏ ở giữa.
 */
export function IconMilestoneGift({ size = 24, className = '', title, variant = 'gold', ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const key = variant === 'silver' || variant === 'purple' ? variant : 'gold';
  const p = PALETTE[key];
  const gradId = `ms-face-${key}`;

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
        <linearGradient id={gradId} x1="10" y1="8" x2="38" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor={p.faceLight} />
          <stop offset="1" stopColor={p.face} />
        </linearGradient>
      </defs>
      <polygon points="24,2 44,13 44,35 24,46 4,35 4,13" fill={p.rim} stroke={p.stroke} strokeWidth={1.6} />
      <polygon points="24,7 39.5,15.5 39.5,32.5 24,41 8.5,32.5 8.5,15.5" fill={`url(#${gradId})`} />
      <polygon points="24,14 33.5,19.2 24,24.4 14.5,19.2" fill={p.cube} />
      <polygon points="14.5,19.2 24,24.4 24,35 14.5,29.8" fill={p.cubeSide} />
      <polygon points="24,24.4 33.5,19.2 33.5,29.8 24,35" fill={p.cube} fillOpacity={0.55} />
    </svg>
  );
}
