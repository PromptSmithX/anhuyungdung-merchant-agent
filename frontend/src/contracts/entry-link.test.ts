import { describe, expect, it } from 'vitest';
import {
  chatHref,
  decodeEntryContext,
  encodeEntryContext,
  parseChatTopic,
  resolveChatTopic,
  topicFromSource,
} from './entry-link';

describe('entryContext deep link', () => {
  const ctx = {
    source: 'ledger_chart' as const,
    targetDate: '2026-11-23',
    artifactVersion: 'snap-2026-11-30-v1',
  };

  it('round-trips', () => {
    expect(decodeEntryContext(encodeEntryContext(ctx))).toEqual(ctx);
  });

  it('builds a chat href with ctx and q (unicode safe)', () => {
    const href = chatHref(ctx, 'Ngày 23/11 thế nào?');
    const url = new URL(href, 'http://x');
    expect(url.pathname).toBe('/chat');
    expect(decodeEntryContext(url.searchParams.get('ctx'))).toEqual(ctx);
    expect(url.searchParams.get('q')).toBe('Ngày 23/11 thế nào?');
  });

  it('returns null for garbage', () => {
    expect(decodeEntryContext('%%%')).toBeNull();
    expect(decodeEntryContext(null)).toBeNull();
    expect(decodeEntryContext(encodeEntryContext(ctx).slice(0, 5))).toBeNull();
  });
});

describe('chat topic (v2)', () => {
  const ctx = { source: 'ledger_chart' as const, targetDate: '2026-11-23', artifactVersion: 'snap-2026-11-30-v1' };

  it('maps sources to default topics', () => {
    expect(topicFromSource('overview')).toBe('golden_hour');
    expect(topicFromSource('growth')).toBe('golden_hour');
    expect(topicFromSource('weekly_report')).toBe('weekly_report');
    expect(topicFromSource('ledger_chart')).toBe('simulation');
    expect(topicFromSource('heatmap')).toBe('heatmap');
    expect(topicFromSource('customers')).toBe('customers');
    expect(topicFromSource(null)).toBe('golden_hour');
  });

  it('parses topic names and ep aliases', () => {
    expect(parseChatTopic('heatmap')).toBe('heatmap');
    expect(parseChatTopic('ep05')).toBe('customers');
    expect(parseChatTopic('account_guide')).toBe('account_guide');
    expect(parseChatTopic('ep08')).toBe('account_guide');
    expect(parseChatTopic('nope')).toBeNull();
  });

  it('resolves explicit topic > ep > ctx.source', () => {
    const href = chatHref(ctx, 'q', 'customers');
    expect(resolveChatTopic(new URL(href, 'http://x').searchParams)).toBe('customers');
    expect(resolveChatTopic(new URL(chatHref(ctx), 'http://x').searchParams)).toBe('simulation');
    expect(resolveChatTopic(new URLSearchParams('ep=ep02'))).toBe('weekly_report');
    expect(resolveChatTopic(new URLSearchParams(''))).toBe('golden_hour');
  });
});
