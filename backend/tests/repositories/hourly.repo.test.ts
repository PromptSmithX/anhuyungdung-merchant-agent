import { describe, it, expect } from 'vitest';
import { env } from 'cloudflare:workers';
import { createD1HourlyRepo } from '../../src/repositories/hourly.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
describe('D1 analytics repositories', () => {
  it('filters hourly rows by merchant, version, date and hour', async () => {
    for (const id of ['repo-a', 'repo-b'])
      await env.DB.prepare(
        `INSERT INTO dim_merchant
          (merchant_id, display_name, category, timezone, opening_hour, closing_hour,
           business_context, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(id, id, 'test', 'Asia/Ho_Chi_Minh', 8, 10, '{"area":"north"}', '2026-01-01')
        .run();
    for (const [id, date, hour, version, value] of [
      ['repo-a', '2026-11-29', 8, 'v1', 1],
      ['repo-a', '2026-11-30', 8, 'v1', 2],
      ['repo-a', '2026-11-30', 9, 'v2', 3],
      ['repo-b', '2026-11-30', 8, 'v1', 4],
    ] as const)
      await env.DB.prepare(
        `INSERT INTO agg_payment_hourly
          (merchant_id, local_date, local_hour, payment_value, transaction_count,
           identified_count, identified_payment_value, data_as_of, artifact_version)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
        .bind(id, date, hour, value, 1, 0, 0, '2026-12-01', version)
        .run();
    const repo = createD1HourlyRepo(env.DB);
    expect(
      await repo.getHourly({
        merchantId: 'repo-a',
        artifactVersion: 'v1',
        startLocalDate: '2026-11-30',
        endLocalDateExclusive: '2026-12-01',
        hourStart: 8,
        hourEndExclusive: 9,
      }),
    ).toEqual([
      {
        localDate: '2026-11-30',
        localHour: 8,
        paymentValue: 2,
        transactionCount: 1,
        identifiedCount: 0,
        identifiedPaymentValue: 0,
      },
    ]);
  });
  it('parses merchant business context and maps opening and closing hours', async () => {
    await env.DB.prepare(
      `
      INSERT INTO dim_merchant
        (merchant_id, display_name, category, timezone, opening_hour, closing_hour,
         business_context, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `,
    )
      .bind(
        'repo-context',
        'Store',
        'test',
        'Asia/Ho_Chi_Minh',
        7,
        21,
        '{"area":"north"}',
        '2026-01-01',
      )
      .run();
    const result = await createD1MerchantRepo(env.DB).getMerchant('repo-context');
    expect(result).toMatchObject({
      businessContext: { area: 'north' },
      openingHour: 7,
      closingHour: 21,
    });
  });
  it('returns null for a missing merchant', async () => {
    expect(await createD1MerchantRepo(env.DB).getMerchant('missing')).toBeNull();
  });
});
