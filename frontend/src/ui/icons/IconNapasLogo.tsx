import type { IconProps } from './types';

export function IconNapasLogo({ size, className = '', title, ...rest }: IconProps) {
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
      {/* Left dynamic swooshes in Navy & Green */}
      <path
        d="M7 6c4-3 9-3 12 0l-3 4c-2-1.8-5-1.8-7 0L7 6z"
        fill="var(--icon-blue-navy)"
      />
      <path
        d="M16 24c-4 3-9 3-12 0l3-4c2 1.8 5 1.8 7 0l2 4z"
        fill="var(--icon-green-napas)"
      />

      {/* "napas" brand lettering in Navy Blue (italic feel) */}
      <path d="M23 12h2.5v1.4c.7-1 1.8-1.6 3.2-1.6 2.2 0 3.4 1.4 3.4 3.6V23h-2.6v-6c0-1.4-.7-2-2-2s-2 .8-2 2V23H23V12z" fill="var(--icon-blue-navy)" />
      <path d="M37 16.5v6.5h-2.5v-1c-.7.8-1.7 1.2-2.8 1.2-2 0-3.4-1.2-3.4-3 0-2 1.6-3 3.8-3h2.2v-.4c0-1-.7-1.6-1.8-1.6-.9 0-1.7.3-2.3 1l-1.2-1.4c1-1 2.3-1.6 3.8-1.6 2.5 0 4 1.3 4 3.9zm-2.5 1.4h-1.8c-1.2 0-1.8.5-1.8 1.4s.7 1.3 1.6 1.3 2-.7 2-1.8v-.9z" fill="var(--icon-blue-navy)" />
      <path d="M39 12h2.5v1.2c.7-.9 1.8-1.4 3-1.4 2.5 0 4 1.8 4 4.2s-1.6 4.2-4 4.2c-1.2 0-2.2-.5-3-1.2V27H39V12zm4.8 2.2c-1.5 0-2.4 1-2.4 2.5s.9 2.5 2.4 2.5 2.4-1 2.4-2.5-.9-2.5-2.4-2.5z" fill="var(--icon-blue-navy)" />
      <path d="M55 16.5v6.5h-2.5v-1c-.7.8-1.7 1.2-2.8 1.2-2 0-3.4-1.2-3.4-3 0-2 1.6-3 3.8-3h2.2v-.4c0-1-.7-1.6-1.8-1.6-.9 0-1.7.3-2.3 1l-1.2-1.4c1-1 2.3-1.6 3.8-1.6 2.5 0 4 1.3 4 3.9zm-2.5 1.4h-1.8c-1.2 0-1.8.5-1.8 1.4s.7 1.3 1.6 1.3 2-.7 2-1.8v-.9z" fill="var(--icon-blue-navy)" />
      <path d="M62 13.8c-.6-.5-1.3-.7-2.1-.7-1.2 0-1.8.6-1.8 1.4 0 .7.5 1.1 1.8 1.5 2 .5 3.2 1 3.2 2.7 0 1.8-1.5 3-3.6 3-1.4 0-2.6-.5-3.4-1.4l1.4-1.5c.6.6 1.4 1 2.2 1 1.1 0 1.8-.5 1.8-1.1s-.5-1-1.7-1.4c-2-.5-3.3-1.1-3.3-2.7 0-1.8 1.5-3 3.5-3 1.1 0 2.3.4 3.1 1l-1.4 1.2z" fill="var(--icon-blue-navy)" />

      {/* "247" Pill Badge in Green */}
      <rect x={66} y={10.5} width={17} height={12} rx={3} fill="var(--icon-green-napas)" />
      <text x={74.5} y={19.2} fill="var(--icon-white)" fontSize={8.5} fontWeight={800} textAnchor="middle" fontFamily="system-ui, sans-serif">
        247
      </text>
    </svg>
  );
}
