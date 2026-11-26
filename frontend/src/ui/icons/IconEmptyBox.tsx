import type { IconProps } from './types';

/** Hộp rỗng (nhan_tien/3): khay mở nắp màu lavender nhạt, vài hạt bụi xanh bay lên phía trên. */
export function IconEmptyBox({ size = 100, className = '', title, ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      className={className}
      {...ariaProps}
      {...rest}
    >
      {title && <title>{title}</title>}
      <defs>
        <linearGradient id="empty-tray-front" x1="60" y1="62" x2="60" y2="104" gradientUnits="userSpaceOnUse">
          <stop stopColor="var(--icon-white)" />
          <stop offset="1" stopColor="var(--icon-gray-200)" />
        </linearGradient>
      </defs>

      {/* Hạt bụi bay lên: cung chấm + vài chấm xanh */}
      <g fill="var(--icon-blue-soft)">
        <circle cx={34} cy={34} r={1.4} />
        <circle cx={42} cy={27} r={1.4} />
        <circle cx={51} cy={24} r={1.4} />
        <circle cx={61} cy={23.5} r={1.4} />
        <circle cx={71} cy={25.5} r={1.4} />
        <circle cx={80} cy={30} r={1.4} />
      </g>
      <g fill="var(--icon-gray-400)">
        <circle cx={96} cy={26} r={2} />
        <circle cx={90} cy={34} r={1.5} />
        <circle cx={100} cy={20} r={1.5} />
      </g>

      {/* Lòng khay (hơi tối, lấm tấm) */}
      <path d="M22 62 L98 62 L106 82 L14 82 Z" fill="var(--icon-gray-300)" fillOpacity={0.55} />
      <g fill="var(--icon-blue-soft)" fillOpacity={0.9}>
        <circle cx={44} cy={68} r={1.3} />
        <circle cx={54} cy={72} r={1.3} />
        <circle cx={64} cy={67} r={1.3} />
        <circle cx={74} cy={72} r={1.3} />
        <circle cx={82} cy={68} r={1.3} />
        <circle cx={58} cy={77} r={1.3} />
      </g>
      <rect x={50} y={72} width={22} height={7} rx={2} fill="var(--icon-gray-300)" fillOpacity={0.8} />

      {/* Mặt trước khay */}
      <path d="M14 82 L106 82 L102 108 Q101.5 110 99.5 110 L20.5 110 Q18.5 110 18 108 Z" fill="url(#empty-tray-front)" stroke="var(--icon-gray-200)" strokeWidth={1.2} />
      <path d="M14 82 H106" stroke="var(--icon-gray-300)" strokeWidth={1.4} />
    </svg>
  );
}
