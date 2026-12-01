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

/** Build the chat route for a portlet CTA. */
export function chatHref(ctx: EntryContext, suggestedQuestion?: string): string {
  const params = new URLSearchParams({ ctx: encodeEntryContext(ctx) });
  if (suggestedQuestion) params.set('q', suggestedQuestion);
  return `/chat?${params.toString()}`;
}
