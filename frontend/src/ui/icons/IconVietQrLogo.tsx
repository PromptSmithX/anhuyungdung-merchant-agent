import type { IconProps } from './types';

/** Logo VietQR: chữ V đỏ vát + "IET" xanh navy mảnh + "QR" xanh đậm (vẽ lại, không dùng ảnh). */
export function IconVietQrLogo({ size, className = '', title, ...rest }: IconProps) {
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
      {/* Chữ V đỏ có 2 nhánh bo, nhánh phải thấp hơn */}
      <path d="M1 5.5 Q1 3.5 3.4 3.8 L10.5 5 L15.4 20.6 L21 6.4 Q22 4.4 24.6 5 L26 5.3 Q27.4 5.7 26.7 7.6 L18.6 25.6 Q17.6 27.4 15.2 27.2 Q13 27 12.4 25 Z" fill="var(--icon-red-vietnam)" />
      <path d="M12.4 25 L16 19.4 L15.4 20.6 Z" fill="var(--icon-red-orange)" opacity={0.45} />
      {/* IET */}
      <text
        x={28}
        y={26}
        fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
        fontSize={17}
        fontWeight={500}
        fill="var(--icon-blue-vietqr)"
        textLength={24}
        lengthAdjust="spacingAndGlyphs"
      >
        IET
      </text>
      {/* QR */}
      <text
        x={53}
        y={26}
        fontFamily="system-ui, -apple-system, Segoe UI, sans-serif"
        fontSize={19}
        fontWeight={800}
        fill="var(--icon-blue-vietqr)"
        textLength={29}
        lengthAdjust="spacingAndGlyphs"
      >
        QR
      </text>
    </svg>
  );
}
