import type { IconProps } from './types';

export function IconBell({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="var(--icon-white)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Top small loop */}
      <path d="M12 3a1.5 1.5 0 0 0-1.5 1.5V5h3v-.5A1.5 1.5 0 0 0 12 3z" strokeWidth={1.8} />

      {/* Bell body curving out to flared bottom rim */}
      <path
        d="M5.5 18h13c-1.5-2-2-4.5-2-7.5a4.5 4.5 0 0 0-9 0c0 3-.5 5.5-2 7.5z"
        strokeWidth={2.4}
      />

      {/* Bottom clapper ball */}
      <path d="M10 19a2.2 2.2 0 0 0 4 0" strokeWidth={2.2} />

      {/* Red notification badge at top right */}
      <circle cx={19.5} cy={4.5} r={3} fill="var(--icon-red-badge)" stroke="var(--icon-white)" strokeWidth={1.2} />
    </svg>
  );
}
