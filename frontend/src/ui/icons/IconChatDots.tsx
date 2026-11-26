import type { IconProps } from './types';

export function IconChatDots({ size = 24, className = '', title, ...rest }: IconProps) {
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
      {/* Rounded square bubble with tail at bottom-left */}
      <path
        d="M4 4.5h16a2.5 2.5 0 0 1 2.5 2.5v9a2.5 2.5 0 0 1-2.5 2.5H8.5L4 21.5v-3A2.5 2.5 0 0 1 1.5 16V7A2.5 2.5 0 0 1 4 4.5z"
        strokeWidth={2.4}
        fill="none"
      />

      {/* 3 white dots inside */}
      <circle cx={7.5} cy={11.5} r={1.2} fill="var(--icon-white)" stroke="none" />
      <circle cx={12} cy={11.5} r={1.2} fill="var(--icon-white)" stroke="none" />
      <circle cx={16.5} cy={11.5} r={1.2} fill="var(--icon-white)" stroke="none" />
    </svg>
  );
}
