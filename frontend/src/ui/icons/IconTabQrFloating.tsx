import type { IconProps } from './types';

export function IconTabQrFloating({ size = 40, className = '', title, ...rest }: IconProps) {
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
      {/* Floating pink circle */}
      <circle cx={24} cy={24} r={23} fill="var(--icon-brand)" />
      {/* 4 Corner brackets */}
      <path
        d="M13 20v-5a2 2 0 0 1 2-2h5 M28 13h5a2 2 0 0 1 2 2v5 M35 28v5a2 2 0 0 1-2 2h-5 M20 35h-5a2 2 0 0 1-2-2v-5"
        stroke="var(--icon-white)"
        strokeWidth={3.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Horizontal center scan line */}
      <line x1={16} y1={24} x2={32} y2={24} stroke="var(--icon-white)" strokeWidth={3} strokeLinecap="round" />
    </svg>
  );
}
