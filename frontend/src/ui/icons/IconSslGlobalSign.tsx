import type { IconProps } from './types';

export function IconSslGlobalSign({ size, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const w = rest.width ?? (size !== undefined ? size : 100);
  const h = rest.height ?? (size !== undefined ? size : 30);

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 100 30"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Background card */}
      <rect x={1} y={1} width={98} height={28} rx={6} fill="var(--icon-white)" stroke="var(--icon-gray-300)" strokeWidth={1} />
      {/* Golden Lock Icon */}
      <rect x={8} y={13} width={11} height={9} rx={2} fill="var(--icon-gold)" />
      <path d="M10.5 13v-3a3 3 0 0 1 6 0v3" stroke="var(--icon-gold-dark)" strokeWidth={1.8} fill="none" />
      <circle cx={13.5} cy={17.5} r={1.2} fill="var(--icon-dark)" />
      {/* "GlobalSign" Blue Brand Paths */}
      <path d="M28 11.5a4.2 4.2 0 0 0-3.8-2.5c-2.4 0-4.2 2-4.2 5s1.8 5 4.2 5c2.2 0 3.6-1.5 3.8-3.5h-4v-1.8h5.8v5.2h-1.5v-1a5 5 0 0 1-4.1 1.7c-3.4 0-5.8-2.5-5.8-5.6s2.4-5.6 5.8-5.6c2.2 0 3.8.9 4.8 2.3l-1.2.8z" fill="var(--icon-blue-ssl)" />
      <rect x={31} y={9} width={1.4} height={10} fill="var(--icon-blue-ssl)" />
      <path d="M36 12a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zm0 1.4a2.1 2.1 0 1 0 0 4.2 2.1 2.1 0 0 0 0-4.2z" fill="var(--icon-blue-ssl)" />
      <path d="M41 9h1.4v4a3.3 3.3 0 0 1 2.7-1.4c2.2 0 3.8 1.8 3.8 3.8s-1.6 3.8-3.8 3.8a3.3 3.3 0 0 1-2.7-1.4v1.2H41V9zm3.8 3.8c-1.4 0-2.4 1.1-2.4 2.5s1 2.5 2.4 2.5 2.4-1.1 2.4-2.5-1-2.5-2.4-2.5z" fill="var(--icon-blue-ssl)" />
      <path d="M54 14.5v4.5h-1.3v-1a2.8 2.8 0 0 1-2.4 1.2c-1.6 0-2.8-1-2.8-2.4s1.2-2.3 3-2.3h2.1v-.3c0-1-.7-1.6-1.8-1.6-.9 0-1.6.4-2 1l-1-.8c.7-.9 1.8-1.4 3.1-1.4 2 0 3.1 1.1 3.1 2.9zm-1.4 1.2h-1.8c-1.1 0-1.8.5-1.8 1.3s.6 1.3 1.5 1.3a2.2 2.2 0 0 0 2.1-1.8v-.8z" fill="var(--icon-blue-ssl)" />
      <rect x={56} y={9} width={1.4} height={10} fill="var(--icon-blue-ssl)" />
      <path d="M63 10.5c-.6-.5-1.4-.8-2.2-.8-1.5 0-2.4.8-2.4 2s.9 1.6 2.3 2c1.6.4 2.5 1 2.5 2.2 0 1.5-1.3 2.5-3 2.5-1.2 0-2.2-.4-2.9-1.2l1-.9c.5.6 1.2.9 1.9.9 1.1 0 1.8-.6 1.8-1.4s-.7-1.1-1.9-1.4c-1.7-.5-2.8-1.1-2.8-2.7 0-1.5 1.2-2.7 3-2.7 1 0 1.9.4 2.6 1l-1 .9z" fill="var(--icon-blue-ssl)" />
      <path d="M65.5 12h1.4v7h-1.4v-7zm0-2.4h1.4V11h-1.4V9.6zm3 2.4h1.3v1a2.8 2.8 0 0 1 2.5-1.2c2.2 0 3.6 1.6 3.6 3.6s-1.4 3.6-3.6 3.6a2.8 2.8 0 0 1-2.5-1.2v3.6h-1.3v-9.4zm3.5 1.2c-1.3 0-2.3 1.1-2.3 2.5s1 2.5 2.3 2.5 2.3-1.1 2.3-2.5-1-2.5-2.3-2.5z" fill="var(--icon-blue-ssl)" />
      <text x={78} y={16.5} fill="var(--icon-gray-600)" fontSize={7.5} fontWeight={600} fontFamily="system-ui, sans-serif">
        SSL
      </text>
    </svg>
  );
}
