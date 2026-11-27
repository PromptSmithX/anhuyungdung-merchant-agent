import type { IconProps } from './types';

/**
 * IconMomoBusiness: Logo vuông bo góc hồng MoMo, chữ "momo" trắng đậm + "BUSINESS" nhỏ bên dưới.
 * Dùng được kích thước 40px ở trang chủ và 60px+ ở màn hình splash.
 */
export function IconMomoBusiness({
  size = 40,
  className = '',
  title,
  ...rest
}: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Nền hồng thương hiệu bo góc tròn */}
      <rect width={48} height={48} rx={12} fill="var(--color-brand, var(--icon-brand))" />

      {/* m-o-m-o: 4 ký tự nét tròn, căn giữa trong khoảng x 5.5 → 42.5 */}
      <g stroke="var(--icon-white)" strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M5.55 22.4V16.4A2.25 2.25 0 0 1 10.05 16.4V22.4M10.05 16.4A2.25 2.25 0 0 1 14.55 16.4V22.4" />
        <circle cx={19.65} cy={18.3} r={3.6} />
        <path d="M24.75 22.4V16.4A2.25 2.25 0 0 1 29.25 16.4V22.4M29.25 16.4A2.25 2.25 0 0 1 33.75 16.4V22.4" />
        <circle cx={38.85} cy={18.3} r={3.6} />
      </g>

      {/* Dòng chữ BUSINESS chữ in hoa nhỏ phía dưới */}
      <text
        x={24}
        y={35}
        textAnchor="middle"
        fill="var(--icon-white)"
        fontSize="6.2"
        fontWeight="800"
        fontFamily="system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
        letterSpacing="1.2"
      >
        BUSINESS
      </text>
    </svg>
  );
}
