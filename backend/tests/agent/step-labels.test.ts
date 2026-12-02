import { describe, expect, it } from 'vitest';
import { describeToolStep } from '../../src/agent/step-labels';
import type { ToolName } from '../../src/domain/context';

describe('describeToolStep', () => {
  it('formats get_kpis labels for single day, range, and granularities, with peak or total detail', () => {
    const byHour = describeToolStep(
      'get_kpis',
      {
        start_date: '2026-11-30',
        end_date_exclusive: '2026-12-01',
        group_by: 'hour',
      },
      {
        status: 'success',
        data: {
          top_bucket: '16:00–17:00',
          top_bucket_count: 14,
          payment_value: 2725000,
          transaction_count: 35,
        },
        error_code: null,
      },
    );
    expect(byHour.label).toBe('Xem tiền khách trả qua MoMo theo giờ · 30/11');
    expect(byHour.detail).toBe('Cao nhất 16:00–17:00 · 14 lần trả');

    const byDayRange = describeToolStep(
      'get_kpis',
      {
        start_date: '2026-11-24',
        end_date_exclusive: '2026-12-01',
        group_by: 'day',
      },
      {
        status: 'success',
        data: {
          top_bucket: 'CN 29/11',
          top_bucket_count: 52,
        },
      },
    );
    expect(byDayRange.label).toBe('Xem tiền khách trả qua MoMo theo ngày · 24/11–30/11');
    expect(byDayRange.detail).toBe('Cao nhất CN 29/11 · 52 lần trả');

    const byWeekdayNoneOutput = describeToolStep('get_kpis', {
      start_date: '2026-11-01',
      end_date_exclusive: '2026-12-01',
      group_by: 'weekday',
    });
    expect(byWeekdayNoneOutput.label).toBe('Xem tiền khách trả qua MoMo theo thứ · 01/11–30/11');
    expect(byWeekdayNoneOutput.detail).toBeNull();

    const totalsOnly = describeToolStep(
      'get_kpis',
      {
        start_date: '2026-11-30',
        end_date_exclusive: '2026-12-01',
        group_by: 'none',
      },
      {
        status: 'success',
        data: {
          payment_value: 2725000,
          transaction_count: 35,
        },
      },
    );
    expect(totalsOnly.label).toBe('Xem tiền khách trả qua MoMo · 30/11');
    expect(totalsOnly.detail).toBe('2.725.000 đ · 35 lần trả');
  });

  it('formats detect_anomaly label and both normal and anomalous details', () => {
    const normal = describeToolStep(
      'detect_anomaly',
      { target_date: '2026-11-30', metric: 'payment_value' },
      { status: 'success', data: { is_anomaly: false, direction: 'none' } },
    );
    expect(normal.label).toBe('Kiểm tra ngày 30/11 có gì bất thường');
    expect(normal.detail).toBe('Không thấy bất thường');

    const anomalousDown = describeToolStep(
      'detect_anomaly',
      { target_date: '2026-11-23', metric: 'payment_value' },
      {
        status: 'success',
        data: { is_anomaly: true, direction: 'down', relative_difference: -0.35 },
      },
    );
    expect(anomalousDown.label).toBe('Kiểm tra ngày 23/11 có gì bất thường');
    expect(anomalousDown.detail).toBe('Giảm bất thường 35%');
  });

  it('formats customers_at_risk label and count detail', () => {
    const res = describeToolStep(
      'customers_at_risk',
      { limit: 10, sort_by: 'risk_ratio' },
      { status: 'success', data: { at_risk_count: 3, eligible_count: 100 } },
    );
    expect(res.label).toBe('Tìm khách lâu chưa quay lại');
    expect(res.detail).toBe('3 khách');
  });

  it('formats simulate_promo label with discount rate and profit/loss detail', () => {
    const profitable = describeToolStep(
      'simulate_promo',
      { mode: 'targeted_retention', discount_rate: 0.05 },
      { status: 'success', data: { delta_vnd: 2725000, feasibility: 'profitable' } },
    );
    expect(profitable.label).toBe('Tính thử khuyến mãi giảm 5%');
    expect(profitable.detail).toBe('Ước tính lời 2.725.000 đ');

    const loss = describeToolStep(
      'simulate_promo',
      { mode: 'happy_hour', discount_rate: 0.2 },
      { status: 'success', data: { delta_vnd: -450000, feasibility: 'loss' } },
    );
    expect(loss.label).toBe('Tính thử khuyến mãi giảm 20%');
    expect(loss.detail).toBe('Ước tính lỗ 450.000 đ');
  });

  it('returns detail null when output carries errorCode', () => {
    const err = describeToolStep(
      'get_kpis',
      { start_date: '2026-11-30', end_date_exclusive: '2026-12-01', group_by: 'hour' },
      { ok: false, errorCode: 'INVALID_ARGUMENTS', data: { top_bucket: '16:00–17:00', top_bucket_count: 14 } },
    );
    expect(err.label).toBe('Xem tiền khách trả qua MoMo theo giờ · 30/11');
    expect(err.detail).toBeNull();
  });

  it('formats read_store_guide labels for all three guides, invalid/missing guide, done title, and error null', () => {
    const finance = describeToolStep(
      'read_store_guide',
      { guide: 'finance_perks' },
      { status: 'success', data: { guide: 'finance_perks', title: 'Đặc quyền tài chính dành cho cửa hàng' } },
    );
    expect(finance.label).toBe('Đọc hướng dẫn đặc quyền tài chính');
    expect(finance.detail).toBe('Đặc quyền tài chính dành cho cửa hàng');

    const hkd = describeToolStep(
      'read_store_guide',
      { guide: 'hkd_link' },
      { status: 'success', data: { guide: 'hkd_link', title: 'Liên kết tài khoản Hộ Kinh Doanh' } },
    );
    expect(hkd.label).toBe('Đọc hướng dẫn liên kết tài khoản hộ kinh doanh');
    expect(hkd.detail).toBe('Liên kết tài khoản Hộ Kinh Doanh');

    const account = describeToolStep(
      'read_store_guide',
      { guide: 'store_account' },
      { status: 'success', data: { guide: 'store_account', title: 'Quản lý cửa hàng, phân quyền và tài khoản' } },
    );
    expect(account.label).toBe('Đọc hướng dẫn quản lý cửa hàng & tài khoản');
    expect(account.detail).toBe('Quản lý cửa hàng, phân quyền và tài khoản');

    const missing = describeToolStep('read_store_guide', {});
    expect(missing.label).toBe('Đọc hướng dẫn cho cửa hàng');
    expect(missing.detail).toBeNull();

    const invalid = describeToolStep(
      'read_store_guide',
      { guide: 'unknown_guide' },
      { ok: false, errorCode: 'INVALID_ARGUMENTS', data: { title: 'Should be ignored' } },
    );
    expect(invalid.label).toBe('Đọc hướng dẫn cho cửa hàng');
    expect(invalid.detail).toBeNull();
  });

  it('falls back to generic labels without throwing on garbage args and outputs', () => {
    const tools: ToolName[] = ['get_kpis', 'detect_anomaly', 'customers_at_risk', 'simulate_promo', 'read_store_guide'];
    for (const tool of tools) {
      const res1 = describeToolStep(
        tool,
        { start_date: 123, end_date_exclusive: {}, group_by: [], target_date: null, discount_rate: 'bad' },
        { status: 'success', data: 'not-an-object' } as unknown as Record<string, unknown>,
      );
      expect(res1.label.length).toBeGreaterThan(0);
      expect(res1.detail).toBeNull();
      expect(res1.label.toLowerCase()).not.toContain('giao dịch');
      expect(res1.label).not.toContain(tool);

      const res2 = describeToolStep(tool, null, null);
      expect(res2.label.length).toBeGreaterThan(0);
      expect(res2.detail).toBeNull();
    }
  });
});
