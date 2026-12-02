// lib/format.ts - Vietnamese locale formatting

/**
 * Parses Date or string safely to avoid timezone shift on YYYY-MM-DD
 */
export function parseDate(date: Date | string): Date {
  if (typeof date === 'string') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      const [y, m, d] = date.split('-').map(Number);
      return new Date(y, m - 1, d);
    }
    return new Date(date);
  }
  return date;
}

/**
 * Định dạng tiền tệ VND: 1.250.000đ, 0đ, -500.000đ (kiểu MoMo: "đ" liền số)
 */
export function formatCurrency(amount: number): string {
  if (isNaN(amount)) return '0đ';
  const rounded = Math.round(amount);
  const sign = rounded < 0 ? '-' : '';
  const absFormatted = Math.abs(rounded).toLocaleString('vi-VN');
  return `${sign}${absFormatted}đ`;
}

/**
 * Định dạng số rút gọn: 1,25 tr / 2,5 tỷ; dưới 1 triệu hiển thị đầy đủ 250.000đ.
 * Tuỳ chọn thousandUnit ('N' hoặc 'k') nếu muốn ép rút gọn hàng nghìn (vd: 850 N).
 */
export function formatCompactCurrency(
  amount: number,
  thousandUnit?: 'N' | 'k'
): string {
  if (isNaN(amount) || amount === 0) return '0đ';

  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);

  if (abs >= 1_000_000_000) {
    const val = Number((abs / 1_000_000_000).toFixed(2));
    const formatted = val.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    return `${sign}${formatted} tỷ`;
  }

  if (abs >= 1_000_000) {
    const val = Number((abs / 1_000_000).toFixed(2));
    const formatted = val.toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    return `${sign}${formatted} tr`;
  }

  if (thousandUnit && abs >= 1_000) {
    const val = Number((abs / 1_000).toFixed(1));
    const formatted = val.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
    return `${sign}${formatted} ${thousandUnit}`;
  }

  return formatCurrency(amount);
}

/**
 * Định dạng phần trăm: +12,5%, -5,2%, 0%
 */
export function formatPercent(value: number, includeSign = false): string {
  if (isNaN(value)) return '0%';
  const rounded = Number(value.toFixed(1));
  const formatted = Math.abs(rounded).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  if (rounded < 0) {
    return `-${formatted}%`;
  }
  if (includeSign && rounded > 0) {
    return `+${formatted}%`;
  }
  return `${formatted}%`;
}

/**
 * Định dạng số nguyên hoặc số thập phân chuẩn vi-VN: 1.234, -5.678
 */
export function formatNumber(
  value: number,
  maximumFractionDigits = 0,
  minimumFractionDigits = 0
): string {
  if (isNaN(value)) return '0';
  return value.toLocaleString('vi-VN', { maximumFractionDigits, minimumFractionDigits });
}

/**
 * Định dạng ngày: T2, 24/11
 */
export function formatDate(date: Date | string): string {
  const d = parseDate(date);
  if (isNaN(d.getTime())) return '';
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const dayOfWeek = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()];
  return `${dayOfWeek}, ${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}`;
}

/**
 * Định dạng giờ: 14:30
 */
export function formatTime(date: Date | string): string {
  const d = parseDate(date);
  if (isNaN(d.getTime())) return '';
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Định dạng ngày giờ kết hợp: 14:30 T2, 24/11
 */
export function formatDateTime(date: Date | string): string {
  const d = parseDate(date);
  if (isNaN(d.getTime())) return '';
  return `${formatTime(d)} ${formatDate(d)}`;
}
