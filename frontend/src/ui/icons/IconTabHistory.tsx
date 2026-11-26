import type { IconProps } from './types';

export function IconTabHistory({ size = 24, className = '', title, active = false, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = active ? 'var(--icon-brand)' : 'currentColor';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Receipt body */}
      <path d="M14 2.5H6a2 2 0 0 0-2 2v15.5l2.5-1.5L9 20l2.5-1.5L14 20V11" />
      {/* Text lines */}
      <line x1={8} y1={6.5} x2={12} y2={6.5} strokeWidth={1.8} />
      <line x1={8} y1={10.5} x2={11} y2={10.5} strokeWidth={1.8} />
      {/* Clock at bottom right */}
      <circle cx={16.5} cy={16.5} r={5} strokeWidth={2} />
      <polyline points="16.5 14 16.5 16.5 18 17.5" strokeWidth={1.8} />
    </svg>
  );
}
