import { describe, expect, it } from 'vitest';
import { chatHref, decodeEntryContext, encodeEntryContext } from './entry-link';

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
