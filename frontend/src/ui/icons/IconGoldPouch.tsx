import type { IconProps } from './types';

export function IconGoldPouch({ size = 36, className = '', title, ...rest }: IconProps) {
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
        {/* Orange-red background gradient */}
        <linearGradient id="pouch-bg-grad" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-orange)" />
          <stop offset="1" stopColor="var(--icon-red)" />
        </linearGradient>
        {/* Gold coin gradient */}
        <linearGradient id="coin-gold-grad" x1="18" y1="6" x2="30" y2="18" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-yellow-star)" />
          <stop offset="1" stopColor="var(--icon-gold-mid)" />
        </linearGradient>
      </defs>

      {/* Rounded container with orange-red gradient */}
      <rect width={48} height={48} rx={12} fill="url(#pouch-bg-grad)" />

      {/* Overflowing gold coins at top */}
      <circle cx={20} cy={14} r={5} fill="url(#coin-gold-grad)" stroke="var(--icon-gold-dark)" strokeWidth={1} />
      <circle cx={28} cy={14} r={5} fill="url(#coin-gold-grad)" stroke="var(--icon-gold-dark)" strokeWidth={1} />
      <circle cx={24} cy={12} r={5.5} fill="url(#coin-gold-grad)" stroke="var(--icon-gold-dark)" strokeWidth={1} />

      {/* Red drawstring pouch body */}
      <path
        d="M17 19c-4 0-7 5-7 12 0 7 6 11 14 11s14-4 14-11c0-7-3-12-7-12H17z"
        fill="var(--icon-red-badge)"
      />
      {/* Pouch ruffled neck frills */}
      <path
        d="M16 19c-1-2-1-4 1-5h14c2 1 2 3 1 5H16z"
        fill="var(--icon-red)"
      />

      {/* Golden ribbon / tie bow at neck */}
      <path
        d="M16 19h16"
        stroke="var(--icon-gold)"
        strokeWidth={2.4}
        strokeLinecap="round"
      />
      {/* Bow loops */}
      <path
        d="M21 19c-2-2-4-1-4 0s2 2 4 1M27 19c2-2 4-1 4 0s-2 2-4 1"
        stroke="var(--icon-gold-light)"
        strokeWidth={1.8}
        fill="none"
      />
      <circle cx={24} cy={19} r={1.6} fill="var(--icon-yellow-star)" />

      {/* Golden medallion on pouch belly with MoMo 'm' or coin */}
      <circle cx={24} cy={30} r={4.5} fill="var(--icon-gold-mid)" stroke="var(--icon-yellow-star)" strokeWidth={1} />
      <path d="M22 32v-2.5c0-.8.5-1.5 1-1.5s1 .7 1 1.5v-1.5c0-.8.5-1.5 1-1.5s1 .7 1 1.5V32" stroke="var(--icon-white)" strokeWidth={1} fill="none" strokeLinecap="round" />
    </svg>
  );
}
