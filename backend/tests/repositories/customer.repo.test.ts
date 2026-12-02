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

it('fetches bounded customer transactions scoped to merchant, customerIds and UTC window', async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM fact_payment_transaction'),
    env.DB.prepare('DELETE FROM agg_customer_stats'),
    env.DB.prepare('DELETE FROM dim_customer'),
    env.DB.prepare('DELETE FROM dim_merchant'),
    env.DB.prepare(
      'INSERT INTO dim_merchant (merchant_id,display_name,category,opening_hour,closing_hour,created_at) VALUES (?,?,?,?,?,?)',
    ).bind('m1', 'M1', 'x', 6, 21, '2026-01-01'),
    env.DB.prepare(
      'INSERT INTO dim_merchant (merchant_id,display_name,category,opening_hour,closing_hour,created_at) VALUES (?,?,?,?,?,?)',
    ).bind('m2', 'M2', 'x', 6, 21, '2026-01-01'),
    env.DB.prepare(
      'INSERT INTO dim_customer (customer_id,merchant_id,source,customer_token,display_alias,first_seen_at) VALUES (?,?,?,?,?,?)',
    ).bind('c1', 'm1', 'test', 't1', 'Alias 1', '2026-01-01'),
    env.DB.prepare(
      'INSERT INTO dim_customer (customer_id,merchant_id,source,customer_token,display_alias,first_seen_at) VALUES (?,?,?,?,?,?)',
    ).bind('c2', 'm1', 'test', 't2', 'Alias 2', '2026-01-01'),
    env.DB.prepare(
      'INSERT INTO dim_customer (customer_id,merchant_id,source,customer_token,display_alias,first_seen_at) VALUES (?,?,?,?,?,?)',
    ).bind('c3', 'm2', 'test', 't3', 'Alias 3', '2026-01-01'),
    env.DB.prepare(
      'INSERT INTO fact_payment_transaction (transaction_id,merchant_id,source,source_transaction_id,customer_id,transaction_at,amount_vnd) VALUES (?,?,?,?,?,?,?)',
    ).bind('tx1', 'm1', 'test', 's1', 'c1', '2026-11-10T03:00:00Z', 45000),
    env.DB.prepare(
      'INSERT INTO fact_payment_transaction (transaction_id,merchant_id,source,source_transaction_id,customer_id,transaction_at,amount_vnd) VALUES (?,?,?,?,?,?,?)',
    ).bind('tx2', 'm1', 'test', 's2', 'c2', '2026-11-11T05:00:00Z', 150000),
    env.DB.prepare(
      'INSERT INTO fact_payment_transaction (transaction_id,merchant_id,source,source_transaction_id,customer_id,transaction_at,amount_vnd) VALUES (?,?,?,?,?,?,?)',
    ).bind('tx_out', 'm1', 'test', 's3', 'c1', '2026-11-01T00:00:00Z', 99000),
    env.DB.prepare(
      'INSERT INTO fact_payment_transaction (transaction_id,merchant_id,source,source_transaction_id,customer_id,transaction_at,amount_vnd) VALUES (?,?,?,?,?,?,?)',
    ).bind('tx_other_merchant', 'm2', 'test', 's4', 'c3', '2026-11-10T03:00:00Z', 88000),
    env.DB.prepare(
      'INSERT INTO fact_payment_transaction (transaction_id,merchant_id,source,source_transaction_id,customer_id,transaction_at,amount_vnd) VALUES (?,?,?,?,?,?,?)',
    ).bind('tx_anon', 'm1', 'test', 's5', null, '2026-11-10T03:00:00Z', 77000),
  ]);

  const repo = createD1CustomerStatsRepo(env.DB);
  expect(
    await repo.getCustomerTransactions!({
      merchantId: 'm1',
      customerIds: [],
      startUtc: '2026-11-05T00:00:00Z',
      endUtcExclusive: '2026-11-15T00:00:00Z',
    }),
  ).toEqual([]);

  const txs = await repo.getCustomerTransactions!({
    merchantId: 'm1',
    customerIds: ['c1', 'c2'],
    startUtc: '2026-11-05T00:00:00Z',
    endUtcExclusive: '2026-11-15T00:00:00Z',
  });
  expect(txs).toEqual([
    { transactionAt: '2026-11-10T03:00:00Z', amountVnd: 45000 },
    { transactionAt: '2026-11-11T05:00:00Z', amountVnd: 150000 },
  ]);
});
