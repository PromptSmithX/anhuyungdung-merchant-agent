import type { ToolOutput } from '@/contracts';

export const DEFAULT_STORE_ID = 'tiem-banh-an-nhien';
export const DISCOUNT_OPTIONS = [5, 10, 15, 20] as const;

export type Verdict = ToolOutput<'simulate_promo'>['verdict'];

/** Màu theo verdict: lời = success, hoà vốn = warning, lỗ = danger (không dùng màu brand). */
export const VERDICT_META: Record<
  Verdict,
  { label: string; text: string; badge: 'success' | 'warning' | 'danger'; tint: string; bar: string; sign: boolean }
> = {
  profit: { label: 'Có lời', text: 'text-success', badge: 'success', tint: 'bg-success/10', bar: 'bg-success', sign: true },
  breakeven: { label: 'Hoà vốn', text: 'text-warning', badge: 'warning', tint: 'bg-warning/10', bar: 'bg-warning', sign: true },
  loss: { label: 'Lỗ', text: 'text-danger', badge: 'danger', tint: 'bg-danger/10', bar: 'bg-danger', sign: false },
};

const CHANNEL_LABELS: Record<string, string> = {
  momo_notification: 'Thông báo MoMo',
  zalo: 'Zalo',
  sms: 'Tin nhắn SMS',
};

export function channelLabel(channel?: string): string {
  if (!channel) return 'Thông báo MoMo';
  return CHANNEL_LABELS[channel] ?? channel;
}
