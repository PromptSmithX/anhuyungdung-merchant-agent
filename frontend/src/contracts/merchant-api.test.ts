import { describe, expect, it } from 'vitest';
import {
  ChatTurnSchema,
  LedgerInsightResponseSchema,
  LedgerResponseSchema,
  OverviewResponseSchema,
  SessionResponseSchema,
} from './merchant-api';

const fixtures = import.meta.glob('../data/mock/fixtures/merchant-api/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, unknown>;

const byName = (name: string) => {
  const key = Object.keys(fixtures).find((k) => k.endsWith(`/${name}`));
  if (!key) throw new Error(`missing fixture ${name}`);
  return fixtures[key];
};

describe('merchant-api fixtures match the P0 contract', () => {
  it('session', () => {
    expect(() => SessionResponseSchema.parse(byName('session.json'))).not.toThrow();
  });

  it('overview — 30/11 is 8.793.000đ / 66 GD', () => {
    const o = OverviewResponseSchema.parse(byName('overview.json'));
    expect(o.data?.today.totals.paymentValue).toBe(8793000);
    expect(o.data?.today.totals.transactionCount).toBe(66);
    expect(o.data?.snapshot.referenceLocalDate).toBe('2026-11-30');
  });

  it.each(['today', 'week', 'month', 'custom'])('ledger-%s', (p) => {
    const l = LedgerResponseSchema.parse(byName(`ledger-${p}.json`));
    const points = l.data?.sameWeekday?.points ?? [];
    // never a baseline date after the target
    for (const pt of points) expect(pt.date <= (l.data?.sameWeekday?.targetDate ?? '')).toBe(true);
    expect(l.data?.customers?.atRiskCount).toBe(48);
  });

  it('ledger insights', () => {
    const names = Object.keys(fixtures).filter((k) => k.includes('ledger-insight-'));
    expect(names.length).toBeGreaterThan(0);
    for (const n of names) expect(() => LedgerInsightResponseSchema.parse(fixtures[n])).not.toThrow();
  });

  it('v2 ledger comparison buckets follow the period', () => {
    const today = LedgerResponseSchema.parse(byName('ledger-today.json')).data!;
    expect(today.recentDays).toHaveLength(14);
    expect(today.weeks).toBeNull();
    const week = LedgerResponseSchema.parse(byName('ledger-week.json')).data!;
    expect(week.weeks!.at(-1)!.partial).toBe(true);
    expect(week.selectedBucketKey).toBe('2026-11-23');
    const month = LedgerResponseSchema.parse(byName('ledger-month.json')).data!;
    expect(month.months!.at(-1)!.label).toBe('T11');
    const custom = LedgerResponseSchema.parse(byName('ledger-custom.json')).data!;
    expect([custom.recentDays, custom.weeks, custom.months]).toEqual([null, null, null]);
  });

  it('v2 overview golden hour + customers', () => {
    const o = OverviewResponseSchema.parse(byName('overview.json')).data!;
    expect(o.goldenHour?.buckets.filter((b) => b.highlight)).toHaveLength(1);
    expect(o.customers?.atRiskCount).toBe(48);
    expect(o.recentPayments.items.length).toBeGreaterThan(3);
  });

  it('chat turns', () => {
    const file = byName('chat-turns.json') as { turns: { turn: unknown }[]; fallback: unknown };
    for (const t of file.turns) expect(() => ChatTurnSchema.parse(t.turn)).not.toThrow();
    expect(() => ChatTurnSchema.parse(file.fallback)).not.toThrow();
  });
});
