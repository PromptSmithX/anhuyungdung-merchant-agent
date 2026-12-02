import type { Env } from '../worker';

function parseLimit(raw: string | undefined, fallback: number): number {
  if (raw === undefined || raw.trim() === '') return fallback;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n >= 0 ? n : fallback;
}

function hourWindowStart(now = new Date()): string {
  return `${now.toISOString().slice(0, 13)}:00:00Z`;
}

function dayWindowStart(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export async function consumeRateLimit(
  db: D1Database,
  bucketKey: string,
  windowStart: string,
  limit: number,
): Promise<{ allowed: boolean; count: number }> {
  const row = await db
    .prepare(
      `INSERT INTO api_usage (bucket_key, window_start, count)
       VALUES (?1, ?2, 1)
       ON CONFLICT (bucket_key, window_start) DO UPDATE
       SET count = api_usage.count + 1
       RETURNING count`,
    )
    .bind(bucketKey, windowStart)
    .first<{ count: number }>();

  const count = Number(row?.count ?? 1);
  return { allowed: count <= limit, count };
}

export async function enforceSessionCreateLimit(request: Request, env: Env): Promise<boolean> {
  const ip = request.headers.get('CF-Connecting-IP')?.trim() || 'local';
  const limit = parseLimit(env.SESSION_CREATE_LIMIT_PER_IP_PER_HOUR, 30);
  const { allowed } = await consumeRateLimit(
    env.DB,
    `session_create:ip:${ip}`,
    hourWindowStart(),
    limit,
  );
  return allowed;
}

export async function enforceChatTurnLimit(sessionId: string, env: Env): Promise<boolean> {
  const sessionLimit = parseLimit(env.TURN_LIMIT_PER_SESSION_PER_HOUR, 30);
  const globalLimit = parseLimit(env.TURN_LIMIT_GLOBAL_PER_DAY, 1500);
  const now = new Date();

  const sessionCheck = await consumeRateLimit(
    env.DB,
    `turn:session:${sessionId}`,
    hourWindowStart(now),
    sessionLimit,
  );
  if (!sessionCheck.allowed) return false;

  const globalCheck = await consumeRateLimit(
    env.DB,
    'turn:global',
    dayWindowStart(now),
    globalLimit,
  );
  return globalCheck.allowed;
}
