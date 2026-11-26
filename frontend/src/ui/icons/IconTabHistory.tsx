import type { IconProps } from './types';

export function IconTabHistory({ size = 24, className = '', title, active = false, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const strokeColor = active ? 'var(--icon-brand)' : 'var(--icon-tab-inactive)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={strokeColor}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Receipt paper with beveled corner */}
      <path d="M14 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h6" strokeWidth={1.8} />
      {/* 3 Text lines */}
      <line x1={6.5} y1={7} x2={14} y2={7} strokeWidth={1.8} />
      <line x1={6.5} y1={10.5} x2={12} y2={10.5} strokeWidth={1.8} />
      <line x1={6.5} y1={14} x2={10} y2={14} strokeWidth={1.8} />

      {/* Clock at bottom right */}
      <circle cx={17} cy={17} r={4.5} strokeWidth={1.8} />
      <polyline points="17 14.5 17 17 19 18" strokeWidth={1.6} />
    </svg>
  );
}
