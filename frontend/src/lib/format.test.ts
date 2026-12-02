import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatCompactCurrency,
  formatPercent,
  formatNumber,
  formatDate,
  formatTime,
  formatDateTime,
  parseDate,
} from './format';

describe('lib/format', () => {
  describe('formatCurrency', () => {
    it('định dạng đúng tiền VND dương', () => {
      expect(formatCurrency(1250000)).toBe('1.250.000đ');
      expect(formatCurrency(50000)).toBe('50.000đ');
    });

    it('xử lý số 0', () => {
      expect(formatCurrency(0)).toBe('0đ');
      expect(formatCurrency(-0)).toBe('0đ');
    });

    it('xử lý số âm', () => {
      expect(formatCurrency(-1250000)).toBe('-1.250.000đ');
      expect(formatCurrency(-500)).toBe('-500đ');
    });

    it('làm tròn số thập phân về số nguyên', () => {
      expect(formatCurrency(1250000.4)).toBe('1.250.000đ');
      expect(formatCurrency(1250000.6)).toBe('1.250.001đ');
    });

    it('xử lý NaN an toàn', () => {
      expect(formatCurrency(NaN)).toBe('0đ');
    });
  });

  describe('formatCompactCurrency', () => {
    it('rút gọn tiền triệu (tr)', () => {
      expect(formatCompactCurrency(1250000)).toBe('1,25 tr');
      expect(formatCompactCurrency(1000000)).toBe('1 tr');
      expect(formatCompactCurrency(1200000)).toBe('1,2 tr');
    });

    it('dưới 1 triệu mặc định hiển thị đầy đủ (250.000đ, 800.000đ)', () => {
      expect(formatCompactCurrency(800000)).toBe('800.000đ');
      expect(formatCompactCurrency(250000)).toBe('250.000đ');
      expect(formatCompactCurrency(15000)).toBe('15.000đ');
    });

    it('rút gọn tiền nghìn khi truyền đơn vị N hoặc k cụ thể', () => {
      expect(formatCompactCurrency(850000, 'N')).toBe('850 N');
      expect(formatCompactCurrency(15000, 'N')).toBe('15 N');
      expect(formatCompactCurrency(15500, 'N')).toBe('15,5 N');
      expect(formatCompactCurrency(500000, 'k')).toBe('500 k');
      expect(formatCompactCurrency(850000, 'k')).toBe('850 k');
    });

    it('rút gọn tiền tỷ', () => {
      expect(formatCompactCurrency(2500000000)).toBe('2,5 tỷ');
      expect(formatCompactCurrency(1000000000)).toBe('1 tỷ');
    });

    it('xử lý số âm rút gọn', () => {
      expect(formatCompactCurrency(-1250000)).toBe('-1,25 tr');
      expect(formatCompactCurrency(-850000)).toBe('-850.000đ');
      expect(formatCompactCurrency(-850000, 'N')).toBe('-850 N');
      expect(formatCompactCurrency(-500000, 'k')).toBe('-500 k');
      expect(formatCompactCurrency(-2500000000)).toBe('-2,5 tỷ');
    });

    it('xử lý số 0 và nhỏ hơn 1.000', () => {
      expect(formatCompactCurrency(0)).toBe('0đ');
      expect(formatCompactCurrency(500)).toBe('500đ');
      expect(formatCompactCurrency(-500)).toBe('-500đ');
    });
  });

  describe('formatPercent', () => {
    it('hiển thị đúng số phần trăm có dấu', () => {
      expect(formatPercent(12.5, true)).toBe('+12,5%');
      expect(formatPercent(-5.2, true)).toBe('-5,2%');
      expect(formatPercent(0, true)).toBe('0%');
    });

    it('hiển thị số phần trăm không dấu cộng', () => {
      expect(formatPercent(12.5, false)).toBe('12,5%');
      expect(formatPercent(-5.2, false)).toBe('-5,2%');
      expect(formatPercent(0, false)).toBe('0%');
    });

    it('làm tròn số lẻ tối đa 1 chữ số thập phân', () => {
      expect(formatPercent(12.55, true)).toBe('+12,6%');
      expect(formatPercent(12.51, true)).toBe('+12,5%');
      expect(formatPercent(-0.01, true)).toBe('0%');
    });
  });

  describe('formatNumber', () => {
    it('định dạng số nguyên chuẩn vi-VN', () => {
      expect(formatNumber(1234)).toBe('1.234');
      expect(formatNumber(1000000)).toBe('1.000.000');
      expect(formatNumber(0)).toBe('0');
      expect(formatNumber(-1234)).toBe('-1.234');
    });

    it('hỗ trợ số thập phân có phân cách dấu phẩy', () => {
      expect(formatNumber(1234.56, 1)).toBe('1.234,6');
      expect(formatNumber(1234.56, 2)).toBe('1.234,56');
      expect(formatNumber(60, 1, 1)).toBe('60,0');
      expect(formatNumber(0, 1, 1)).toBe('0,0');
    });
  });

  describe('formatDate, formatTime, formatDateTime', () => {
    it('formatDate định dạng thứ ngày/tháng', () => {
      // 2026-11-23 là Thứ Hai (T2)
      const d1 = new Date(2026, 10, 23);
      expect(formatDate(d1)).toBe('T2, 23/11');

      // 2026-11-24 là Thứ Ba (T3)
      expect(formatDate('2026-11-24')).toBe('T3, 24/11');

      // 2026-11-29 là Chủ Nhật (CN)
      expect(formatDate('2026-11-29')).toBe('CN, 29/11');
    });

    it('formatTime định dạng giờ phút HH:mm', () => {
      const d = new Date(2026, 10, 24, 14, 5);
      expect(formatTime(d)).toBe('14:05');
    });

    it('formatDateTime kết hợp giờ và ngày', () => {
      const d = new Date(2026, 10, 24, 8, 30);
      expect(formatDateTime(d)).toBe('08:30 T3, 24/11');
    });

    it('parseDate bảo toàn ngày từ chuỗi YYYY-MM-DD không bị lệch múi giờ', () => {
      const d = parseDate('2026-11-24');
      expect(d.getFullYear()).toBe(2026);
      expect(d.getMonth()).toBe(10); // tháng 11 (0-indexed)
      expect(d.getDate()).toBe(24);
    });
  });
});
