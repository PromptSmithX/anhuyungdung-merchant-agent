import type { IconProps } from './types';

export function IconCopy({ size = 20, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const color = 'var(--icon-brand)';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Back paper sheet */}
      <path d="M8 4h8a2 2 0 0 1 2 2v10" strokeWidth={2} />

      {/* Front paper sheet with folded top-right corner */}
      <path
        d="M5 8h6l5 5v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V10a2 2 0 0 1 2-2z"
        strokeWidth={2.2}
      />
      {/* Folded corner triangle */}
      <path d="M11 8v5h5" strokeWidth={1.8} />
    </svg>
  );
}
