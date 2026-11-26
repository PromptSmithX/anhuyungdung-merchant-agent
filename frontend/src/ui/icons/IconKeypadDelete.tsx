import type { IconProps } from './types';

export function IconKeypadDelete({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Left-pointing backspace tag */}
      <path d="M21 4H8l-6 8 6 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
      {/* Cross ✕ */}
      <line x1={18} y1={9} x2={12} y2={15} />
      <line x1={12} y1={9} x2={18} y2={15} />
    </svg>
  );
}
