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
      {/* Red emblem shield / flag triangle */}
      <path
        d="M7 6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10c0 5.5-4 9.5-8 11.5-4-2-8-6-8-11.5V6z"
        fill="var(--icon-red-vietnam)"
      />
      {/* Golden star in emblem */}
      <polygon
        points="15,7.5 16.5,12 21,12 17.5,14.5 19,19 15,16 11,19 12.5,14.5 9,12 13.5,12"
        fill="var(--icon-yellow-star)"
      />
      {/* "Viet" text in Navy Blue */}
      <path d="M28 8l3.2 12h2.2L36.6 8h-2.3l-2.1 8.5-2-8.5H28z" fill="var(--icon-blue-vietqr)" />
      <rect x={38} y={11} width={2} height={9} rx={0.5} fill="var(--icon-blue-vietqr)" />
      <circle cx={39} cy={8.5} r={1.2} fill="var(--icon-blue-vietqr)" />
      <path
        d="M42 15.5c0-2.8 2-4.8 4.5-4.8s4.2 1.8 4.2 4.5v.8H44c.2 1.5 1.3 2.2 2.6 2.2 1 0 1.8-.4 2.2-1.2l1.6.8c-.8 1.4-2.2 2.2-3.8 2.2-2.8 0-4.6-2-4.6-4.5zm6.8-.8c-.1-1.3-.9-2.1-2.3-2.1s-2.2.8-2.4 2.1h4.7z"
        fill="var(--icon-blue-vietqr)"
      />
      <path d="M53 10v2h2v1.8h-2v4.2c0 .8.3 1.2 1 1.2.4 0 .8-.1 1-.2l.3 1.6c-.5.3-1.2.4-1.8.4-1.8 0-2.5-1-2.5-2.6v-4.6h-1.5v-1.8h1.5V10H53z" fill="var(--icon-blue-vietqr)" />
      {/* "QR" text in Vibrant Red */}
      <path
        d="M64 15.5c0 3-2 5-4.8 5-1.5 0-2.8-.6-3.6-1.6l-1 1.2-1.3-1.1 1.1-1.3c-.6-.7-1-1.4-1-2.2 0-3 2-5 4.8-5 2.8 0 4.8 2 4.8 5zm-4.8-3.2c-1.7 0-2.8 1.4-2.8 3.2 0 .8.3 1.6.8 2.2l3.4-4c-.4-.9-.9-1.4-1.4-1.4zm2.8 3.2c0-.9-.3-1.6-.8-2.2l-3.4 4c.4.9.9 1.4 1.4 1.4 1.7 0 2.8-1.4 2.8-3.2z"
        fill="var(--icon-red-vietnam)"
      />
      <path
        d="M66 11h3.6c2.2 0 3.5 1.1 3.5 2.8 0 1.2-.7 2-1.8 2.4l2.2 3.8h-2.4l-1.8-3.4h-1.3V20H66V11zm2 3.8h1.5c.9 0 1.5-.4 1.5-1.1s-.6-1.1-1.5-1.1H68v2.2z"
        fill="var(--icon-red-vietnam)"
      />
    </svg>
  );
}
