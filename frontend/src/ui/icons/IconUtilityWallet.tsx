import type { IconProps } from './types';

export function IconUtilityWallet({ size = 28, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      stroke="var(--icon-brand)"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Wallet body */}
      <path d="M4 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8z" />
      {/* Front flap with snap */}
      <path d="M4 11h18a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H4" />
      <circle cx={19.5} cy={15} r={1.2} fill="var(--icon-brand)" stroke="none" />
    </svg>
  );
}
