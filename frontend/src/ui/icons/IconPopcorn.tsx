import type { IconProps } from './types';

export function IconPopcorn({ size = 36, className = '', title, ...rest }: IconProps) {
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
        <linearGradient id="popcorn-box-bg" x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-gold-light)" />
          <stop offset="1" stopColor="var(--icon-amber)" stopOpacity={0.3} />
        </linearGradient>
      </defs>
      {/* Warm rounded container */}
      <rect width={48} height={48} rx={12} fill="url(#popcorn-box-bg)" />
      {/* Popcorn bucket */}
      <path d="M15 22l2.5 16a2 2 0 0 0 2 1.8h9a2 2 0 0 0 2-1.8L33 22H15z" fill="var(--icon-white)" />
      {/* Red stripes on bucket */}
      <path d="M19 22l1 17.5h2.5L21.5 22H19z" fill="var(--icon-red)" />
      <path d="M26.5 22l-1 17.5H28l1-17.5h-2.5z" fill="var(--icon-red)" />
      {/* Overflowing fluffy popcorn */}
      <circle cx={20} cy={18} r={4.5} fill="var(--icon-yellow-star)" />
      <circle cx={28} cy={18} r={4.5} fill="var(--icon-yellow-star)" />
      <circle cx={24} cy={14} r={5} fill="var(--icon-yellow)" />
      <circle cx={16} cy={20} r={3.5} fill="var(--icon-popcorn-cream)" />
      <circle cx={32} cy={20} r={3.5} fill="var(--icon-popcorn-cream)" />
      {/* Cinema movie ticket stub */}
      <path d="M30 11l6 4-2 3-6-4 2-3z" fill="var(--icon-brand)" />
    </svg>
  );
}
