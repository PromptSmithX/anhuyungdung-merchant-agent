import { describe, it, expect } from 'vitest';
import { cn } from './cn';

describe('cn utility', () => {
  it('preserves both text color and custom font size without collision', () => {
    expect(cn('text-brand-fg', 'text-body')).toBe('text-brand-fg text-body');
    expect(cn('text-surface', 'text-title')).toBe('text-surface text-title');
    expect(cn('text-text', 'text-caption')).toBe('text-text text-caption');
    expect(cn('text-label', 'text-text-muted')).toBe('text-label text-text-muted');
    expect(cn('text-pill', 'text-brand')).toBe('text-pill text-brand');
    expect(cn('text-micro', 'text-text-muted')).toBe('text-micro text-text-muted');
  });

  it('correctly resolves font size conflicts', () => {
    expect(cn('text-caption', 'text-body')).toBe('text-body');
    expect(cn('text-title', 'text-heading')).toBe('text-heading');
  });

  it('correctly resolves text color conflicts', () => {
    expect(cn('text-brand', 'text-danger')).toBe('text-danger');
    expect(cn('text-brand-fg', 'text-text')).toBe('text-text');
  });
});
