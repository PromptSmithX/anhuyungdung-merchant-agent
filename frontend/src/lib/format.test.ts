import { describe, it, expect } from 'vitest';
import { formatCurrency, formatCompactCurrency, formatPercent, formatDate } from '../lib/format';

describe('lib/format', () => {
  it('formatCurrency định dạng đúng tiền VND', () => {
    const res = formatCurrency(1250000);
    // Chuẩn tiếng Việt: 1.250.000 ₫
    expect(res).toContain('1.250.000');
    expect(res).toContain('₫');
  });

  it('formatCompactCurrency rút gọn tr và k', () => {
    expect(formatCompactCurrency(1250000)).toBe('1,25 tr');
    expect(formatCompactCurrency(500000)).toBe('500 k');
  });

  it('formatPercent hiển thị đúng số phần trăm có dấu', () => {
    expect(formatPercent(12.5, true)).toBe('+12,5%');
    expect(formatPercent(-5.2, true)).toBe('-5,2%');
  });

  it('formatDate định dạng thứ ngày/tháng', () => {
    // 2026-11-23 là Thứ Hai (T2)
    const d = new Date(2026, 10, 23); // month 10 is November
    expect(formatDate(d)).toBe('T2, 23/11');
  });
});
