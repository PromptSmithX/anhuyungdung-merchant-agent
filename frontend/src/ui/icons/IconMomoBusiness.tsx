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

      {/* mo-mo: vẽ dạng nét cong thương hiệu MoMo đặc trưng */}
      {/* m1 */}
      <path
        d="M7 23V16.5C7 13.5 8.5 11.5 10.2 11.5S13.4 13.5 13.4 16.5V23M13.4 16.5C13.4 13.5 14.9 11.5 16.6 11.5S19.8 13.5 19.8 16.5V23"
        stroke="var(--icon-white)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* o1 */}
      <circle
        cx={24.2}
        cy={17.5}
        r={3.8}
        stroke="var(--icon-white)"
        strokeWidth={2.4}
        fill="none"
      />
      {/* m2 */}
      <path
        d="M28.5 23V16.5C28.5 13.5 30 11.5 31.7 11.5S34.9 13.5 34.9 16.5V23M34.9 16.5C34.9 13.5 36.4 11.5 38.1 11.5S41.3 13.5 41.3 16.5V23"
        stroke="var(--icon-white)"
        strokeWidth={2.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* o2 (tâm ở 45.5 hơi sát mép, nên cân chỉnh 4 ký tự m-o-m-o trong không gian 48) */}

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
