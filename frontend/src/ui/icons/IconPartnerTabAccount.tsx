import type { IconProps } from './types';

/**
 * IconPartnerTabAccount: Người dùng trong vòng tròn.
 * Icon tab dạng nét (stroke, currentColor) cho tab "Tài khoản".
 */
export function IconPartnerTabAccount({
  size = 24,
  className = '',
  title,
  ...rest
}: IconProps) {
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
      {/* Vòng tròn bên ngoài */}
      <circle cx={12} cy={12} r={9.5} />
      {/* Đầu người dùng */}
      <circle cx={12} cy={9.5} r={3} />
      {/* Vai người dùng */}
      <path d="M6.8 18.2C7.5 15.8 9.5 14.5 12 14.5C14.5 14.5 16.5 15.8 17.2 18.2" />
    </svg>
  );
}
