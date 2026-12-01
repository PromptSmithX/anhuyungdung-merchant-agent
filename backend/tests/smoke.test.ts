import { env } from 'cloudflare:workers';
import { describe, expect, it } from 'vitest';
import { addDays, isoWeekday, toLocalParts } from '../src/domain/dates';

describe('scaffold', () => {
  it('has migrated D1 tables', async () => {
    const r = await env.DB.prepare(
      "SELECT count(*) AS n FROM sqlite_master WHERE type='table' AND name IN ('dim_merchant','agg_payment_hourly','ai_message')",
    ).first<{ n: number }>();
    expect(r?.n).toBe(3);
  });
  it('date helpers', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(isoWeekday('2026-11-30')).toBe(1);
    expect(toLocalParts('2026-11-30T17:00:00Z', 'Asia/Ho_Chi_Minh')).toEqual({ localDate: '2026-12-01', localHour: 0 });
  });
});
