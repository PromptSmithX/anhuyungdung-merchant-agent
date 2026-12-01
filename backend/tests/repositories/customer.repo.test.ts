import { env } from 'cloudflare:workers';
import { expect, it } from 'vitest';
import { createD1CustomerStatsRepo } from '../../src/repositories/customer.repo';
it('joins aliases and scopes customer aggregates to merchant and artifact version', async () => {
  for (const m of ['m1', 'm2'])
    await env.DB.prepare(
      'INSERT INTO dim_merchant (merchant_id,display_name,category,opening_hour,closing_hour,created_at) VALUES (?,?,?,?,?,?)',
    )
      .bind(m, m, 'x', 0, 24, '2026-01-01')
      .run();
  for (const [c, m, v] of [
    ['c1', 'm1', 'v1'],
    ['c2', 'm1', 'v2'],
    ['c3', 'm2', 'v1'],
  ]) {
    await env.DB.prepare(
      'INSERT INTO dim_customer (customer_id,merchant_id,source,customer_token,display_alias,first_seen_at) VALUES (?,?,?,?,?,?)',
    )
      .bind(c, m, 'test', c, `Alias ${c}`, '2026-01-01')
      .run();
    await env.DB.prepare(
      'INSERT INTO agg_customer_stats (merchant_id,customer_id,first_payment_at,last_payment_at,payment_days,transaction_count,total_value,median_interval_days,interval_sample_count,data_as_of,artifact_version) VALUES (?,?,?,?,?,?,?,?,?,?,?)',
    )
      .bind(m, c, '2026-01-01', '2026-01-02', 3, 4, 100, 1, 2, '2026-01-03', v)
      .run();
  }
  const rows = await createD1CustomerStatsRepo(env.DB).getCustomerStats({
    merchantId: 'm1',
    artifactVersion: 'v1',
  });
  expect(rows).toHaveLength(1);
  expect(rows[0]!.displayAlias).toBe('Alias c1');
  expect(rows[0]!.customerId).toBe('c1');
});
