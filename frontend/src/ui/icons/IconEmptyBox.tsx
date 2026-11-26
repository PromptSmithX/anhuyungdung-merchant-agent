import type { IconProps } from './types';

export function IconEmptyBox({ size = 100, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id="empty-box-front" x1="60" y1="60" x2="60" y2="105" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-box-gray-light)" />
          <stop offset="1" stopColor="var(--icon-box-gray)" />
        </linearGradient>
        <linearGradient id="empty-box-side" x1="30" y1="60" x2="90" y2="105" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-box-gray)" />
          <stop offset="1" stopColor="var(--icon-box-gray-mid)" />
        </linearGradient>
      </defs>

      {/* Floating sparkles and stars emerging from open box */}
      {/* Big center star */}
      <path
        d="M60 22c0 6-5 9-8 9 3 0 8 3 8 9 0-6 5-9 8-9-3 0-8-3-8-9z"
        fill="var(--icon-box-star)"
      />
      {/* Top right star */}
      <path
        d="M86 32c0 4-3 6-5 6 2 0 5 2 5 6 0-4 3-6 5-6-2 0-5-2-5-6z"
        fill="var(--icon-gold-mid)"
      />
      {/* Top left star */}
      <path
        d="M34 38c0 3-2.5 4.5-4 4.5 1.5 0 4 1.5 4 4.5 0-3 2.5-4.5 4-4.5-1.5 0-4-1.5-4-4.5z"
        fill="var(--icon-yellow-star)"
      />
      {/* Glowing particles / dots */}
      <circle cx={48} cy={34} r={2.5} fill="var(--icon-brand)" fillOpacity={0.6} />
      <circle cx={74} cy={26} r={2} fill="var(--icon-blue-link)" fillOpacity={0.6} />
      <circle cx={68} cy={44} r={3} fill="var(--icon-yellow-star)" />
      <circle cx={44} cy={48} r={1.8} fill="var(--icon-gold)" />

      {/* Silver-gray Box 3D Isometric View */}
      {/* Left Front Face */}
      <path d="M26 66l34 18v30l-34-18V66z" fill="url(#empty-box-side)" />
      {/* Right Front Face */}
      <path d="M60 84l34-18v30l-34 18V84z" fill="url(#empty-box-front)" />
      {/* Inner Cavity */}
      <path d="M60 84l-34-18 34-18 34 18-34 18z" fill="var(--icon-box-gray-dark)" />

      {/* Left Flap (Folded Outward) */}
      <path d="M26 66l-14-10 26-10 14 10-26 10z" fill="var(--icon-box-gray-light)" />
      {/* Right Flap (Folded Outward) */}
      <path d="M94 66l14-10-26-10-14 10 26 10z" fill="var(--icon-box-gray)" />
      {/* Back Left Flap */}
      <path d="M52 48l-10-12 18-8 10 12-18 8z" fill="var(--icon-box-gray-light)" fillOpacity={0.7} />
      {/* Back Right Flap */}
      <path d="M68 48l10-12-18-8-10 12 18 8z" fill="var(--icon-box-gray-light)" fillOpacity={0.5} />

      {/* Front edge subtle highlight */}
      <path d="M59 84v28h2V84h-2z" fill="var(--icon-white)" fillOpacity={0.4} />
    </svg>
  );
}
