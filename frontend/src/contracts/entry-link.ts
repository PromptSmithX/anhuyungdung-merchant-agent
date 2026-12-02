// LEAD-OWNED. Context Bridge deep link between partner portlets and the Moni chat.
// URL shape: /chat?ctx=<base64url(JSON EntryContext)>&q=<suggested question, optional>
// The chat validates `ctx` with EntryContextSchema; invalid/stale ctx is ignored (chat still opens).
import { EntryContextSchema, type EntryContext } from './merchant-api';

function toBase64Url(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = '';
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(value: string): string {
  const b64 = value.replace(/-/g, '+').replace(/_/g, '/');
  const bin = atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4));
  return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
}

export function encodeEntryContext(ctx: EntryContext): string {
  return toBase64Url(JSON.stringify(EntryContextSchema.parse(ctx)));
}

/** Returns null for missing, malformed or schema-invalid values. Never throws. */
export function decodeEntryContext(value: string | null | undefined): EntryContext | null {
  if (!value) return null;
  try {
    const parsed = EntryContextSchema.safeParse(JSON.parse(fromBase64Url(value)));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

// ---------- v2: chat topic tabs (Stitch prototype ep01..ep05) ----------
// Frontend-only: the topic picks which of the 5 chat tabs opens; the backend never sees it.
export const CHAT_TOPICS = [
  'golden_hour',
  'weekly_report',
  'simulation',
  'heatmap',
  'customers',
  // v3 (BA agent UX update): static intro topics, opened from the floating Moni on Finance / Community.
  'finance_perks',
  'hkd_link',
  // v4: store management / staff permissions / account linking guide, opened from the Account tab.
  'account_guide',
] as const;
export type ChatTopic = (typeof CHAT_TOPICS)[number];

const EP_ALIAS: Record<string, ChatTopic> = {
  ep01: 'golden_hour',
  ep02: 'weekly_report',
  ep03: 'simulation',
  ep04: 'heatmap',
  ep05: 'customers',
  ep06: 'finance_perks',
  ep07: 'hkd_link',
  ep08: 'account_guide',
};

/** Default tab for an entry source (prototype mapping). */
export function topicFromSource(source: EntryContext['source'] | null | undefined): ChatTopic {
  switch (source) {
    case 'weekly_report':
      return 'weekly_report';
    case 'ledger_chart':
      return 'simulation';
    case 'heatmap':
      return 'heatmap';
    case 'customers':
      return 'customers';
    default:
      return 'golden_hour'; // overview, growth, ledger, none
  }
}

/** Accepts a ChatTopic or a legacy prototype alias (ep01..ep07). Null when unknown. Never throws. */
export function parseChatTopic(value: string | null | undefined): ChatTopic | null {
  if (!value) return null;
  if ((CHAT_TOPICS as readonly string[]).includes(value)) return value as ChatTopic;
  return EP_ALIAS[value] ?? null;
}

/**
 * Resolve the tab to open from /chat search params:
 * explicit `topic` (or `ep`) > topicFromSource(ctx.source) > 'golden_hour'.
 */
export function resolveChatTopic(params: URLSearchParams): ChatTopic {
  const explicit = parseChatTopic(params.get('topic')) ?? parseChatTopic(params.get('ep'));
  if (explicit) return explicit;
  return topicFromSource(decodeEntryContext(params.get('ctx'))?.source);
}

/** Build the chat route for a portlet CTA. `topic` defaults to topicFromSource(ctx.source) when omitted. */
export function chatHref(ctx: EntryContext, suggestedQuestion?: string, topic?: ChatTopic): string {
  const params = new URLSearchParams({ ctx: encodeEntryContext(ctx) });
  if (suggestedQuestion) params.set('q', suggestedQuestion);
  if (topic) params.set('topic', topic);
  return `/chat?${params.toString()}`;
}
