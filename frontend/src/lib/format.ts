// lib/format.ts
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(amount).replace('₫', '₫');
}

export function formatCompactCurrency(amount: number): string {
  if (Math.abs(amount) >= 1_000_000_000) {
    const val = (amount / 1_000_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    return `${val} tỷ`;
  }
  if (Math.abs(amount) >= 1_000_000) {
    const val = (amount / 1_000_000).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    return `${val} tr`;
  }
  if (Math.abs(amount) >= 1_000) {
    const val = (amount / 1_000).toLocaleString('vi-VN', { maximumFractionDigits: 1 });
    return `${val} k`;
  }
  return formatCurrency(amount);
}

export function formatPercent(value: number, includeSign = false): string {
  const formatted = value.toLocaleString('vi-VN', { maximumFractionDigits: 1 });
  if (includeSign && value > 0) {
    return `+${formatted}%`;
  }
  return `${formatted}%`;
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  const day = d.getDate();
  const month = d.getMonth() + 1;
  const dayOfWeek = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'][d.getDay()];
  return `${dayOfWeek}, ${day.toString().padStart(2, '0')}/${month.toString().padStart(2, '0')}`;
}
