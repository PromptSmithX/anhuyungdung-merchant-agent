import type { IconProps } from './types';

export function IconQrShare({ size = 24, className = '', title, ...rest }: IconProps) {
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
      {/* Curved forward arrow: upward curve from bottom-left pointing to the right */}
      <path
        d="M4 19c0-5 3.5-8.5 9-8.5h5"
        strokeWidth={2.4}
      />
      {/* Arrowhead pointing right */}
      <path d="M14 6l5 4.5-5 4.5" strokeWidth={2.4} />
    </svg>
  );
}
