import type { IconProps } from './types';

export function IconChatDots({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2.4}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Rounded square speech bubble */}
      <path d="M4 4h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8.5L4 22V6a2 2 0 0 1 2-2z" />
      {/* 3 horizontal dots inside */}
      <circle cx={8.5} cy={11.5} r={1.3} fill="currentColor" stroke="none" />
      <circle cx={12} cy={11.5} r={1.3} fill="currentColor" stroke="none" />
      <circle cx={15.5} cy={11.5} r={1.3} fill="currentColor" stroke="none" />
    </svg>
  );
}
