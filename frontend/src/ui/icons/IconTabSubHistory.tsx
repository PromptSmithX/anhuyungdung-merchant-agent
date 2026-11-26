import type { IconProps } from './types';

export function IconTabSubHistory({ size = 24, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      {/* Vòng tròn quay ngược, hở ở góc trên trái */}
      <path d="M3.4 12.2 A8.6 8.6 0 1 0 6 5.9" />
      {/* Mũi tên ở đầu cung */}
      <path d="M2.6 3.6 L6.2 5.6 L4.2 9.2" />
      {/* Kim đồng hồ chữ L */}
      <path d="M12 7.6 V12.4 H15.4" />
    </svg>
  );
}
