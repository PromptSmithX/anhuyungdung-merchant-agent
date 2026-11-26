import type { IconProps } from './types';

export function IconVietQrLogo({ size, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const w = rest.width ?? (size !== undefined ? size : 84);
  const h = rest.height ?? (size !== undefined ? size : 30);

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 84 30"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Stylized Red "V" with golden star */}
      <path
        d="M6 7h4l4.5 13.5L19 7h4L15.5 23h-3.5L6 7z"
        fill="var(--icon-red-vietnam)"
      />
      {/* Golden star on the V */}
      <polygon
        points="14.5,9.5 15.5,12.5 18.5,12.5 16,14.5 17,17.5 14.5,15.5 12,17.5 13,14.5 10.5,12.5 13.5,12.5"
        fill="var(--icon-yellow-star)"
      />

      {/* "IET" text in Navy Blue */}
      <rect x={24} y={9} width={2.5} height={14} rx={0.5} fill="var(--icon-blue-vietqr)" />
      <path d="M29 9h7v2.5h-4.5v3.2h4v2.5h-4v3.3h4.8V23H29V9z" fill="var(--icon-blue-vietqr)" />
      <path d="M40 9h7v2.5h-2.2V23h-2.6V11.5H40V9z" fill="var(--icon-blue-vietqr)" />

      {/* "QR" text in Vibrant Red */}
      <path
        d="M58 16c0 4-2.6 6.8-6.2 6.8-1.8 0-3.4-.7-4.4-2l-1.2 1.4-1.8-1.4 1.4-1.6c-.8-.9-1.2-1.9-1.2-3.2 0-4 2.8-6.8 6.6-6.8 3.8 0 6.8 2.8 6.8 6.8zm-6.4-4c-2.2 0-3.6 1.8-3.6 4s1.4 4 3.6 4c.8 0 1.6-.3 2.2-.8l-4.4-5.2c.6-1.2 1.4-2 2.2-2zm3.6 4c0-1.2-.4-2.2-1.2-2.8l-4.4 5.2c.6 1 1.4 1.6 2.4 1.6 2 0 3.2-1.8 3.2-4z"
        fill="var(--icon-red-vietnam)"
      />
      <path
        d="M60 9h4.8c3 0 4.8 1.5 4.8 3.8 0 1.6-.9 2.8-2.4 3.3L70.5 23H67l-2.6-4.5h-1.9V23H60V9zm2.5 5.2h2c1.2 0 2-.6 2-1.5s-.8-1.5-2-1.5h-2v3z"
        fill="var(--icon-red-vietnam)"
      />
    </svg>
  );
}
