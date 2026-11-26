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
      {/* Left dynamic swooshes */}
      <path
        d="M8 7c4-3 9-3 12 0l-3 4c-2-1.8-5-1.8-7 0L8 7z"
        fill="var(--icon-blue-navy)"
      />
      <path
        d="M17 23c-4 3-9 3-12 0l3-4c2 1.8 5 1.8 7 0l2 4z"
        fill="var(--icon-green-napas)"
      />
      {/* "napas" brand lettering */}
      <path d="M24 13h2.2v1.2c.6-.9 1.6-1.4 2.8-1.4 2 0 3 1.2 3 3.2V22h-2.3v-5.4c0-1.2-.6-1.8-1.7-1.8-1 0-1.8.7-1.8 1.8V22H24V13z" fill="var(--icon-blue-navy)" />
      <path d="M36 17v5h-2.2v-.9c-.6.7-1.5 1-2.4 1-1.8 0-3-1-3-2.6 0-1.8 1.4-2.6 3.4-2.6h2v-.3c0-.9-.6-1.4-1.6-1.4-.8 0-1.5.3-2 .8l-1.1-1.2c.9-.9 2-1.4 3.4-1.4 2.2 0 3.5 1.1 3.5 3.4zm-2.2 1.2h-1.6c-1 0-1.6.4-1.6 1.2 0 .7.6 1.1 1.4 1.1.9 0 1.8-.6 1.8-1.5v-.8z" fill="var(--icon-blue-navy)" />
      <path d="M38 13h2.2v1c.6-.8 1.6-1.2 2.7-1.2 2.2 0 3.6 1.6 3.6 3.8s-1.4 3.8-3.6 3.8c-1 0-2-.4-2.6-1.1V26H38V13zm4.2 2c-1.3 0-2.1.9-2.1 2.2s.8 2.2 2.1 2.2 2.1-.9 2.1-2.2-.8-2.2-2.1-2.2z" fill="var(--icon-blue-navy)" />
      <path d="M52 17v5h-2.2v-.9c-.6.7-1.5 1-2.4 1-1.8 0-3-1-3-2.6 0-1.8 1.4-2.6 3.4-2.6h2v-.3c0-.9-.6-1.4-1.6-1.4-.8 0-1.5.3-2 .8l-1.1-1.2c.9-.9 2-1.4 3.4-1.4 2.2 0 3.5 1.1 3.5 3.4zm-2.2 1.2h-1.6c-1 0-1.6.4-1.6 1.2 0 .7.6 1.1 1.4 1.1.9 0 1.8-.6 1.8-1.5v-.8z" fill="var(--icon-blue-navy)" />
      <path d="M58 14.5c-.5-.4-1.1-.6-1.8-.6-1 0-1.6.5-1.6 1.2 0 .6.4 1 1.6 1.3 1.8.4 2.8.9 2.8 2.4 0 1.6-1.3 2.6-3.2 2.6-1.2 0-2.3-.4-3-1.2l1.2-1.3c.5.5 1.2.9 2 .9 1 0 1.6-.4 1.6-1s-.4-.9-1.5-1.2c-1.8-.4-2.9-1-2.9-2.4 0-1.6 1.3-2.6 3.1-2.6.9 0 2 .3 2.7.9l-1 1z" fill="var(--icon-blue-navy)" />
      {/* "247" Pill Badge in Green */}
      <rect x={62} y={11} width={20} height={11} rx={3} fill="var(--icon-green-napas)" />
      <text x={72} y={19} fill="var(--icon-white)" fontSize={8.5} fontWeight={800} textAnchor="middle" fontFamily="system-ui, sans-serif">
        247
      </text>
    </svg>
  );
}
