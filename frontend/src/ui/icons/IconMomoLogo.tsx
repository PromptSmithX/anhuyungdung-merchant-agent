import type { IconProps } from './types';

export function IconMomoLogo({ size = 36, className = '', title, variant = 'square', ...rest }: IconProps) {
  const ariaProps = title ? { role: 'img' as const } : { 'aria-hidden': true as const };

  const isOutline = variant === 'outline';
  const textColor = isOutline ? 'var(--icon-brand)' : 'var(--icon-white)';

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
      {/* Background container according to variant */}
      {variant === 'round' ? (
        <circle cx={24} cy={24} r={23} fill="var(--icon-brand)" />
      ) : variant === 'outline' ? (
        <rect x={2} y={2} width={44} height={44} rx={12} stroke="var(--icon-brand)" strokeWidth={3.5} fill="none" />
      ) : (
        <rect width={48} height={48} rx={13} fill="var(--icon-brand)" />
      )}

      {/* Top 'mo' */}
      {/* 'm' top: 2 rounded arches */}
      <path
        d="M10 22.5v-7.2c0-.5.4-.9.9-.9h.4c.5 0 .9.4.9.9v.5c.7-1 1.8-1.6 3.1-1.6 1.3 0 2.3.6 2.8 1.7.8-1.1 2-1.7 3.3-1.7 2 0 3.4 1.4 3.4 3.5v4.8c0 .5-.4.9-.9.9h-.5c-.5 0-.9-.4-.9-.9v-4.4c0-1.2-.8-2-1.9-2s-1.9.8-1.9 2v4.4c0 .5-.4.9-.9.9h-.5c-.5 0-.9-.4-.9-.9v-4.4c0-1.2-.8-2-1.9-2s-1.9.8-1.9 2v4.4c0 .5-.4.9-.9.9h-.5c-.5 0-.9-.4-.9-.9z"
        fill={textColor}
      />
      {/* 'o' top: circle ring */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M32.5 14c2.8 0 5 2.2 5 5s-2.2 5-5 5-5-2.2-5-5 2.2-5 5-5zm0 2.2c-1.6 0-2.8 1.2-2.8 2.8s1.2 2.8 2.8 2.8 2.8-1.2 2.8-2.8-1.2-2.8-2.8-2.8z"
        fill={textColor}
      />

      {/* Bottom 'mo' */}
      {/* 'm' bottom: 2 rounded arches */}
      <path
        d="M10 35v-7.2c0-.5.4-.9.9-.9h.4c.5 0 .9.4.9.9v.5c.7-1 1.8-1.6 3.1-1.6 1.3 0 2.3.6 2.8 1.7.8-1.1 2-1.7 3.3-1.7 2 0 3.4 1.4 3.4 3.5V35c0 .5-.4.9-.9.9h-.5c-.5 0-.9-.4-.9-.9v-4.4c0-1.2-.8-2-1.9-2s-1.9.8-1.9 2V35c0 .5-.4.9-.9.9h-.5c-.5 0-.9-.4-.9-.9v-4.4c0-1.2-.8-2-1.9-2s-1.9.8-1.9 2V35c0 .5-.4.9-.9.9h-.5c-.5 0-.9-.4-.9-.9z"
        fill={textColor}
      />
      {/* 'o' bottom: circle ring */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M32.5 26.5c2.8 0 5 2.2 5 5s-2.2 5-5 5-5-2.2-5-5 2.2-5 5-5zm0 2.2c-1.6 0-2.8 1.2-2.8 2.8s1.2 2.8 2.8 2.8 2.8-1.2 2.8-2.8-1.2-2.8-2.8-2.8z"
        fill={textColor}
      />
    </svg>
  );
}
