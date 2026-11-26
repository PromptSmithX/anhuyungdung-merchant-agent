import type { IconProps } from './types';

export function IconChecklistLink({ size = 32, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="var(--icon-brand)"
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Bank building on left */}
      <path d="M11 4L20 9H2L11 4z" />
      <line x1={4} y1={12} x2={4} y2={23} strokeWidth={2} />
      <line x1={18} y1={12} x2={18} y2={18} strokeWidth={2} />
      <line x1={2} y1={25} x2={18} y2={25} strokeWidth={2} />
      {/* Interlinked chain rings on right */}
      <circle cx={22} cy={20} r={4.5} strokeWidth={2.2} />
      <circle cx={25} cy={16} r={4.5} strokeWidth={2.2} />
    </svg>
  );
}
