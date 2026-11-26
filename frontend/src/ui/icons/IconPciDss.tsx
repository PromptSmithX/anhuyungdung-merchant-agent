import type { IconProps } from './types';

export function IconPciDss({ size, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  const w = rest.width ?? (size !== undefined ? size : 78);
  const h = rest.height ?? (size !== undefined ? size : 30);

  return (
    <svg
      width={w}
      height={h}
      viewBox="0 0 78 30"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Green security shield with checkmark */}
      <path
        d="M11 5l8 3v6.5c0 5-3.5 8.5-8 9.5-4.5-1-8-4.5-8-9.5V8l8-3z"
        fill="var(--icon-green-pci)"
      />
      <path
        d="M8 14.5l2.2 2.2 4.8-4.8"
        stroke="var(--icon-white)"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* "PCI" Text in bold green */}
      <path d="M23 8h5a3.5 3.5 0 0 1 0 7h-5v5h-2.5V8h2.5zm0 4.8h4.8a1.2 1.2 0 0 0 0-2.4H23v2.4z" fill="var(--icon-green-pci)" />
      <path d="M38 10a5 5 0 0 0-4.5-2.2c-2.8 0-5 2.2-5 5.5s2.2 5.5 5 5.5a5 5 0 0 0 4.5-2.2l-1.6-1.4a3.2 3.2 0 0 1-2.9 1.6c-1.8 0-3.2-1.5-3.2-3.5s1.4-3.5 3.2-3.5c1.4 0 2.4.7 2.9 1.6L38 10z" fill="var(--icon-green-pci)" />
      <rect x={40.5} y={8} width={2.5} height={12} rx={0.5} fill="var(--icon-green-pci)" />

      {/* "DSS" Subtext paths */}
      <path d="M46 10h3c1.8 0 3.2 1.4 3.2 3.5s-1.4 3.5-3.2 3.5h-3V10zm1.8 5.2h1.2c1 0 1.8-.7 1.8-2s-.8-2-1.8-2h-1.2v4z" fill="var(--icon-green-pci)" />
      <path d="M57 11.2c-.5-.4-1.1-.6-1.8-.6-1 0-1.4.5-1.4 1s.5.8 1.4 1c1.5.4 2.4.9 2.4 2s-1.2 2.4-2.8 2.4c-1.2 0-2.2-.5-2.6-1.2l1.2-.9c.4.6.9.8 1.5.8.8 0 1.3-.4 1.3-.9s-.5-.7-1.3-.9c-1.6-.5-2.5-1.1-2.5-2.2 0-1.3 1.1-2.2 2.6-2.2 1 0 1.8.3 2.4.8l-.9 1z" fill="var(--icon-green-pci)" />
      <path d="M63 11.2c-.5-.4-1.1-.6-1.8-.6-1 0-1.4.5-1.4 1s.5.8 1.4 1c1.5.4 2.4.9 2.4 2s-1.2 2.4-2.8 2.4c-1.2 0-2.2-.5-2.6-1.2l1.2-.9c.4.6.9.8 1.5.8.8 0 1.3-.4 1.3-.9s-.5-.7-1.3-.9c-1.6-.5-2.5-1.1-2.5-2.2 0-1.3 1.1-2.2 2.6-2.2 1 0 1.8.3 2.4.8l-.9 1z" fill="var(--icon-green-pci)" />
    </svg>
  );
}
