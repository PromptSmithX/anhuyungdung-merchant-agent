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
      {/* Background capsule */}
      <rect x={1} y={1} width={76} height={28} rx={6} fill="var(--icon-white)" stroke="var(--icon-gray-300)" strokeWidth={1} />
      {/* Green security shield with check */}
      <path d="M12 6l6 2.5v5c0 4.5-2.5 7.5-6 8.5-3.5-1-6-4-6-8.5v-5L12 6z" fill="var(--icon-green-pci)" />
      <path d="M9.5 13.5l1.8 1.8 3.5-3.5" stroke="var(--icon-white)" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      {/* "PCI" Text paths */}
      <path d="M24 10h4a2.5 2.5 0 0 1 0 5h-4v5h-2V10h2zm0 3.5h3.8a1 1 0 0 0 0-2H24v2z" fill="var(--icon-gray-800)" />
      <path d="M37 12a4.5 4.5 0 0 0-4-2c-2.5 0-4.5 2-4.5 5s2 5 4.5 5a4.5 4.5 0 0 0 4-2l-1.4-1.2a3 3 0 0 1-2.6 1.4c-1.6 0-2.8-1.3-2.8-3.2s1.2-3.2 2.8-3.2c1.2 0 2.1.6 2.6 1.4L37 12z" fill="var(--icon-gray-800)" />
      <rect x={39} y={10} width={2} height={10} fill="var(--icon-gray-800)" />
      {/* "DSS" Subtext paths */}
      <path d="M44 11h2.5c1.6 0 2.8 1.2 2.8 3s-1.2 3-2.8 3H44v-6zm1.5 4.8h1c.8 0 1.5-.6 1.5-1.8s-.7-1.8-1.5-1.8h-1v3.6z" fill="var(--icon-green-pci)" />
      <path d="M53.5 12.2c-.4-.4-.9-.6-1.5-.6-.8 0-1.2.4-1.2.8s.4.7 1.2.9c1.3.4 2 .8 2 1.8 0 1.2-1 2-2.3 2-1 0-1.8-.4-2.2-1l1-.8c.3.5.7.7 1.2.7.7 0 1.1-.3 1.1-.7s-.4-.6-1.1-.8c-1.4-.4-2.1-.9-2.1-1.9 0-1.1.9-1.9 2.2-1.9.8 0 1.5.3 2 .7l-.7.9z" fill="var(--icon-green-pci)" />
      <path d="M58.5 12.2c-.4-.4-.9-.6-1.5-.6-.8 0-1.2.4-1.2.8s.4.7 1.2.9c1.3.4 2 .8 2 1.8 0 1.2-1 2-2.3 2-1 0-1.8-.4-2.2-1l1-.8c.3.5.7.7 1.2.7.7 0 1.1-.3 1.1-.7s-.4-.6-1.1-.8c-1.4-.4-2.1-.9-2.1-1.9 0-1.1.9-1.9 2.2-1.9.8 0 1.5.3 2 .7l-.7.9z" fill="var(--icon-green-pci)" />
    </svg>
  );
}
