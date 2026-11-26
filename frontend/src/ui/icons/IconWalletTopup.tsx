import type { IconProps } from './types';

export function IconWalletTopup({ size = 28, className = '', title, ...rest }: IconProps) {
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
      {/* Wallet rectangle outline with opening on left */}
      <path d="M12 4h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V16" />
      {/* Arrow pointing in from left into wallet */}
      <path d="M3 10h9m-4-4l4 4-4 4" />
    </svg>
  );
}
