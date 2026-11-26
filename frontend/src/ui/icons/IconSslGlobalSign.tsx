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
      {/* Blue circular padlock badge */}
      <circle cx={14} cy={15} r={10} fill="var(--icon-blue-ssl)" />
      <rect x={10} y={13.5} width={8} height={6.5} rx={1.5} fill="var(--icon-white)" />
      <path d="M12 13.5v-2a2 2 0 0 1 4 0v2" stroke="var(--icon-white)" strokeWidth={1.4} fill="none" />
      <circle cx={14} cy={16.5} r={0.9} fill="var(--icon-blue-ssl)" />

      {/* "secure" small text */}
      <text x={28} y={11} fill="var(--icon-blue-ssl)" fontSize={6} fontWeight={600} fontFamily="system-ui, sans-serif">
        secure
      </text>

      {/* "GlobalSign" wordmark */}
      <path d="M33 16a3.5 3.5 0 0 0-3.2-2c-2 0-3.5 1.6-3.5 3.8s1.5 3.8 3.5 3.8c1.8 0 3-1.2 3.2-2.8h-3.2v-1.4h4.6v4h-1.2v-.8a4 4 0 0 1-3.4 1.4c-2.8 0-4.8-2-4.8-4.5s2-4.5 4.8-4.5c1.8 0 3 .7 3.8 1.8l-1 .7z" fill="var(--icon-blue-navy)" />
      <rect x={35} y={13.5} width={1.2} height={8.5} fill="var(--icon-blue-navy)" />
      <path d="M39 16a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 1.2a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z" fill="var(--icon-blue-navy)" />
      <path d="M43.5 13.5h1.2v3.2a2.8 2.8 0 0 1 2.3-1.2c1.8 0 3.2 1.5 3.2 3.2s-1.4 3.2-3.2 3.2a2.8 2.8 0 0 1-2.3-1.2v1h-1.2V13.5zm3.2 3.2c-1.2 0-2 1-2 2.2s.8 2.2 2 2.2 2-1 2-2.2-.8-2.2-2-2.2z" fill="var(--icon-blue-navy)" />
      <text x={53} y={20} fill="var(--icon-blue-navy)" fontSize={8.5} fontWeight={700} fontFamily="system-ui, sans-serif">
        Sign
      </text>
    </svg>
  );
}
