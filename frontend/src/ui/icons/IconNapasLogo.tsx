import type { IconProps } from './types';

/** Logo napas 247: chữ "napas" xanh navy in nghiêng đậm + "247" xanh dương chuyển xanh lá (vẽ lại). */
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
      <defs>
        <linearGradient id="napas-247-grad" x1="52" y1="0" x2="84" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-sky)" />
          <stop offset="0.6" stopColor="var(--icon-blue-primary)" />
          <stop offset="1" stopColor="var(--icon-green-light)" />
        </linearGradient>
      </defs>
      <text
        x={1}
        y={21}
        fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
        fontSize={20}
        fontStyle="italic"
        fontWeight={800}
        fill="var(--icon-blue-navy)"
        textLength={50}
        lengthAdjust="spacingAndGlyphs"
      >
        napas
      </text>
      <text
        x={53}
        y={21}
        fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
        fontSize={20}
        fontStyle="italic"
        fontWeight={800}
        fill="url(#napas-247-grad)"
        textLength={30}
        lengthAdjust="spacingAndGlyphs"
      >
        247
      </text>
    </svg>
  );
}
