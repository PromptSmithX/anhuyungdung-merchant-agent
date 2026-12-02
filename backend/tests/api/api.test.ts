import { env } from 'cloudflare:workers';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  ApiErrorSchema,
  ChatTurnSchema,
  ConversationListResponseSchema,
  CreateConversationResponseSchema,
  HealthResponseSchema,
  LedgerInsightResponseSchema,
  LedgerResponseSchema,
  MessageHistoryResponseSchema,
  OverviewResponseSchema,
  SessionResponseSchema,
} from '../../src/api/dto';
import { createCommitVerifiedTurn } from '../../src/agent/turn-persistence';
import { sessionRequestContext } from '../../src/config';
import type { VerifiedTurnOutcome } from '../../src/domain/ports';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import { simulatePromotion } from '../../src/services/promotion-simulation';
import worker, { type Env } from '../../src/worker';
import { seedDb } from '../helpers/seed-db';

const baseEnv: Env = {
  DB: env.DB,
  ARTIFACT_VERSION: 'snap-2026-11-30-v1',
  DEMO_DATA_AS_OF: '2026-11-30T17:00:00Z',
  DEMO_MERCHANT_ID: 'm_annhien',
  OPENAI_MODEL: 'gpt-6.1-terra',
  MAX_AGENT_ROUNDS: '5',
  MAX_TOOL_CALLS: '8',
  DEV_HARNESS: '0',
  SESSION_SECRET: 'test-session-secret-0123456789abcdef',
};

function extractCookiePair(setCookie: string | null): string {
  if (!setCookie) throw new Error('Missing Set-Cookie');
  return setCookie.split(';')[0]!;
}

async function createSession(
  customEnv: Env = baseEnv,
  headers: Record<string, string> = {},
  url = 'http://localhost/api/session',
) {
  const res = await worker.fetch(
    new Request(url, {
      method: 'POST',
      headers: {
        Origin: new URL(url).origin,
        ...headers,
      },
    }),
    customEnv,
  );
  return res;
}

describe('Public HTTP API', () => {
  beforeAll(seedDb, 120_000);

  it('serves GET /health with D1 check', async () => {
    const res = await worker.fetch(new Request('http://localhost/health'), baseEnv);
    expect(res.status).toBe(200);
    const body = HealthResponseSchema.parse(await res.json());
    expect(body).toEqual({
      ok: true,
      artifactVersion: 'snap-2026-11-30-v1',
      db: 'ok',
    });
  });

  it('manages signed HttpOnly sessions, rejects missing/tampered cookies, and keeps /dev private', async () => {
    const missingRes = await worker.fetch(
      new Request('http://localhost/api/merchant/overview'),
      baseEnv,
    );
    expect(missingRes.status).toBe(401);
    expect(ApiErrorSchema.parse(await missingRes.json()).errorCode).toBe('UNAUTHORIZED');

    const sessionRes = await createSession();
    expect(sessionRes.status).toBe(200);
    expect(sessionRes.headers.get('Cache-Control')).toBe('no-store');
    const setCookie = sessionRes.headers.get('Set-Cookie');
    expect(setCookie).toContain('moni_sid=');
    expect(setCookie).toContain('HttpOnly');
    expect(setCookie).toContain('SameSite=Lax');
    expect(setCookie).not.toContain('Secure');
    const sessionBody = SessionResponseSchema.parse(await sessionRes.json());
    expect(sessionBody.snapshot.label).toBe('Dữ liệu mô phỏng · đến 30/11/2026');

    const cookiePair = extractCookiePair(setCookie);

    // Idempotent refresh preserves the same session ID
    const refreshRes = await createSession(baseEnv, { Cookie: cookiePair });
    expect(refreshRes.status).toBe(200);
    expect(extractCookiePair(refreshRes.headers.get('Set-Cookie'))).toBe(cookiePair);

    // Remote HTTPS host adds Secure attribute
    const httpsRes = await createSession(baseEnv, {}, 'https://demo.example/api/session');
    expect(httpsRes.headers.get('Set-Cookie')).toContain('Secure');

    // Tampered cookie -> 401
    const tamperedCookie = `${cookiePair.slice(0, -4)}AAAA`;
    const tamperedRes = await worker.fetch(
      new Request('http://localhost/api/merchant/overview', {
        headers: { Cookie: tamperedCookie },
      }),
      baseEnv,
    );
    expect(tamperedRes.status).toBe(401);
    expect(ApiErrorSchema.parse(await tamperedRes.json()).errorCode).toBe('UNAUTHORIZED');

    // Dev routes stay 404 when DEV_HARNESS=0
    const devRes = await worker.fetch(
      new Request('http://localhost/dev/history?conversationId=x', {
        headers: { Host: 'localhost' },
      }),
      baseEnv,
    );
    expect(devRes.status).toBe(404);
  });

  it('returns overview totals, 4-month bars, insight, goldenHour, customers, and <=10 descending recent payments', async () => {
    const sRes = await createSession();
    const cookie = extractCookiePair(sRes.headers.get('Set-Cookie'));

    const res = await worker.fetch(
      new Request('http://localhost/api/merchant/overview', {
        headers: { Cookie: cookie },
      }),
      baseEnv,
    );
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    const parsed = OverviewResponseSchema.parse(await res.json());
    expect(parsed.data).not.toBeNull();
    expect(parsed.data!.today.totals.paymentValue).toBe(8793000);
    expect(parsed.data!.today.totals.transactionCount).toBe(66);
    expect(parsed.data!.month.bars.map((b) => b.label)).toEqual(['T08', 'T09', 'T10', 'T11']);
    expect(parsed.data!.month.previousMonthGrowthRate).toBeCloseTo(
      (270883000 - 289190000) / 289190000,
      10,
    );
    expect(parsed.data!.recentPayments.supported).toBe(true);
    expect(parsed.data!.recentPayments.items.length).toBeLessThanOrEqual(10);
    expect(parsed.data!.recentPayments.items.length).toBe(10);
    const timestamps = parsed.data!.recentPayments.items.map((p) => p.transactionAt);
    expect(timestamps).toEqual([...timestamps].sort().reverse());

    // v2: goldenHour is null when no comparable slot has positive growth -> same_weekday fallback + 180-day CustomerAttention
    expect(parsed.data!.goldenHour).toBeNull();
    expect(parsed.data!.insight?.insightKey).toBe('same_weekday:overview:2026-11-30:snap-2026-11-30-v1');
    expect(parsed.data!.insight?.entryContext.source).toBe('overview');
    expect(parsed.data!.customers?.atRiskCount).toBe(48);
    expect(parsed.data!.customers?.eligibleCount).toBe(444);
    expect(parsed.data!.customers?.cohortPaymentValue).toBe(98306000);
  });

  it('serves ledger for today/week/month/custom, validates ranges, heatmap gaps/zeros, and cohort', async () => {
    const sRes = await createSession();
    const cookie = extractCookiePair(sRes.headers.get('Set-Cookie'));

    for (const qs of [
      'period=today',
      'period=week',
      'period=month',
      'period=custom&startDate=2026-10-01&endDateExclusive=2026-12-01',
    ]) {
      const res = await worker.fetch(
        new Request(`http://localhost/api/merchant/ledger?${qs}`, {
          headers: { Cookie: cookie },
        }),
        baseEnv,
      );
      expect(res.status).toBe(200);
      const body = LedgerResponseSchema.parse(await res.json());
      expect(body.data).not.toBeNull();
      expect(body.data!.customers?.atRiskCount).toBe(48);
      expect(body.data!.customers?.eligibleCount).toBe(444);
      expect(body.data!.customers?.identificationCoverage).toBeCloseTo(0.6735, 4);
      if (body.data!.sameWeekday) {
        for (const p of body.data!.sameWeekday.points) {
          expect(p.date <= body.data!.sameWeekday.targetDate).toBe(true);
        }
      }
    }

    // Invalid ranges -> 400
    for (const badQs of [
      'period=custom&startDate=2026-01-01&endDateExclusive=2026-12-01', // >180 days & outside snapshot
      'period=custom&startDate=2026-06-01&endDateExclusive=2026-06-10', // outside snapshot start
      'period=custom&startDate=2026-11-01&endDateExclusive=2026-12-05', // outside snapshot end
      'period=custom&startDate=2026-11-10', // missing endDateExclusive
      'period=today&selectedDate=2026-12-05', // selectedDate outside snapshot
    ]) {
      const res = await worker.fetch(
        new Request(`http://localhost/api/merchant/ledger?${badQs}`, {
          headers: { Cookie: cookie },
        }),
        baseEnv,
      );
      expect(res.status).toBe(400);
      expect(ApiErrorSchema.parse(await res.json()).errorCode).toBe('INVALID_INPUT');
    }

    // Heatmap gap check: 2026-09-10 11..13h gap => 09-12 and 12-15 on T5 (isoWeekday 4)
    // Case 1: custom 2026-09-10..2026-09-11 -> T5 09-12 & 12-15 are no_coverage
    const gapDayRes = await worker.fetch(
      new Request(
        'http://localhost/api/merchant/ledger?period=custom&startDate=2026-09-10&endDateExclusive=2026-09-11',
        { headers: { Cookie: cookie } },
      ),
      baseEnv,
    );
    expect(gapDayRes.status).toBe(200);
    const gapDayBody = LedgerResponseSchema.parse(await gapDayRes.json());
    const t5Cells = gapDayBody.data!.heatmap!.cells.filter((c) => c.isoWeekday === 4);
    expect(t5Cells.find((c) => c.hourStart === 9)?.state).toBe('no_coverage');
    expect(t5Cells.find((c) => c.hourStart === 12)?.state).toBe('no_coverage');
    expect(t5Cells.find((c) => c.hourStart === 6)?.observedDays).toBe(1);

    // Case 2: September full month -> T5 has 4 Thursdays in Sept, 2026-09-10 excluded for 09-12 & 12-15 => observedDays = 3
    const septRes = await worker.fetch(
      new Request(
        'http://localhost/api/merchant/ledger?period=custom&startDate=2026-09-01&endDateExclusive=2026-10-01',
        { headers: { Cookie: cookie } },
      ),
      baseEnv,
    );
    expect(septRes.status).toBe(200);
    const septBody = LedgerResponseSchema.parse(await septRes.json());
    const septT5 = septBody.data!.heatmap!.cells.filter((c) => c.isoWeekday === 4);
    expect(septT5.find((c) => c.hourStart === 6)?.observedDays).toBe(4);
    expect(septT5.find((c) => c.hourStart === 9)?.observedDays).toBe(3);
    expect(septT5.find((c) => c.hourStart === 12)?.observedDays).toBe(3);

    // Case 3: covered slot with 0 transactions => state === 'zero' (2026-11-23 T2 12-15 has 0 tx across hours 12,13,14)
    const zeroRes = await worker.fetch(
      new Request(
        'http://localhost/api/merchant/ledger?period=custom&startDate=2026-11-23&endDateExclusive=2026-11-24',
        { headers: { Cookie: cookie } },
      ),
      baseEnv,
    );
    expect(zeroRes.status).toBe(200);
    const zeroBody = LedgerResponseSchema.parse(await zeroRes.json());
    const t2Noon = zeroBody.data!.heatmap!.cells.find(
      (c) => c.isoWeekday === 1 && c.hourStart === 12,
    );
    expect(t2Noon?.state).toBe('zero');
    expect(t2Noon?.observedDays).toBe(1);
    expect(t2Noon?.intensity).toBe(0);

    // Ledger insight endpoint for historical targetDate (back-compat ?targetDate= -> same_weekday)
    const insightRes = await worker.fetch(
      new Request('http://localhost/api/merchant/ledger/insight?targetDate=2026-10-05', {
        headers: { Cookie: cookie },
      }),
      baseEnv,
    );
    expect(insightRes.status).toBe(200);
    const insightBody = LedgerInsightResponseSchema.parse(await insightRes.json());
    expect(insightBody.data?.kind).toBe('same_weekday');
    expect(insightBody.data?.label).toBe('Doanh thu ngày 05/10');
    expect(insightBody.data?.totals?.paymentValue).toBe(8326000);
    expect(insightBody.data?.totals?.transactionCount).toBe(81);
    expect(insightBody.data?.window).toEqual({
      startLocalDate: '2026-10-05',
      endLocalDateExclusive: '2026-10-06',
    });
    expect(insightBody.data?.sameWeekday?.points.at(-1)?.date).toBe('2026-10-05');
    for (const p of insightBody.data?.sameWeekday?.points ?? []) {
      expect(p.date <= '2026-10-05').toBe(true);
    }

    // v2 Ledger comparison buckets per period
    const todayLedger = LedgerResponseSchema.parse(
      await (
        await worker.fetch(new Request('http://localhost/api/merchant/ledger?period=today', {
          headers: { Cookie: cookie },
        }), baseEnv)
      ).json(),
    ).data!;
    expect(todayLedger.recentDays).toHaveLength(14);
    expect(todayLedger.recentDays![0]!.date).toBe('2026-11-17');
    expect(todayLedger.recentDays![13]!.date).toBe('2026-11-30');
    expect(todayLedger.recentDays![13]!.label).toBe('30/11');
    expect(todayLedger.recentDays![13]!.isoWeekday).toBe(1);
    expect(todayLedger.recentDays![13]!.observed).toBe(true);
    expect(todayLedger.weeks).toBeNull();
    expect(todayLedger.months).toBeNull();
    expect(todayLedger.selectedBucketKey).toBeNull();
    expect(todayLedger.heatmap?.window).toEqual({
      startLocalDate: '2026-11-01',
      endLocalDateExclusive: '2026-12-01',
    });

    // 14-day clipping at snapshot start
    const clippedTodayLedger = LedgerResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger?period=today&selectedDate=2026-06-10', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(clippedTodayLedger.recentDays).toHaveLength(7);
    expect(clippedTodayLedger.recentDays![0]!.date).toBe('2026-06-04');

    const weekLedger = LedgerResponseSchema.parse(
      await (
        await worker.fetch(new Request('http://localhost/api/merchant/ledger?period=week', {
          headers: { Cookie: cookie },
        }), baseEnv)
      ).json(),
    ).data!;
    expect(weekLedger.recentDays).toBeNull();
    expect(weekLedger.months).toBeNull();
    expect(weekLedger.weeks).toHaveLength(7);
    expect(weekLedger.weeks![1]!.label).toBe('26/10–01/11');
    expect(weekLedger.weeks![1]!.rangeLabel).toBe('26/10 – 01/11');
    expect(weekLedger.weeks![5]!.label).toBe('23–29/11');
    expect(weekLedger.weeks![5]!.partial).toBe(false);
    expect(weekLedger.weeks![6]!.key).toBe('2026-11-30');
    expect(weekLedger.weeks![6]!.partial).toBe(true);
    expect(weekLedger.selectedBucketKey).toBe('2026-11-23');
    expect(weekLedger.heatmap?.window).toEqual({
      startLocalDate: '2026-11-23',
      endLocalDateExclusive: '2026-11-30',
    });
    expect(weekLedger.window).toEqual({
      startLocalDate: '2026-11-30',
      endLocalDateExclusive: '2026-12-01',
    });
    expect(weekLedger.totals).toEqual(todayLedger.totals);
    expect(weekLedger.heatmap?.cells.find((c) => c.isoWeekday === 7 && c.hourStart === 6)?.observedDays).toBe(1);

    const monthLedger = LedgerResponseSchema.parse(
      await (
        await worker.fetch(new Request('http://localhost/api/merchant/ledger?period=month', {
          headers: { Cookie: cookie },
        }), baseEnv)
      ).json(),
    ).data!;
    expect(monthLedger.recentDays).toBeNull();
    expect(monthLedger.weeks).toBeNull();
    expect(monthLedger.months).toHaveLength(6);
    expect(monthLedger.months!.map((m) => m.label)).toEqual(['T6', 'T7', 'T8', 'T9', 'T10', 'T11']);
    expect(monthLedger.months![0]!.partial).toBe(true);
    expect(monthLedger.months![5]!.partial).toBe(false);
    expect(monthLedger.months![5]!.monthLabel).toBe('tháng 11');
    expect(monthLedger.selectedBucketKey).toBe('2026-11');
    expect(monthLedger.heatmap?.window).toEqual({
      startLocalDate: '2026-11-01',
      endLocalDateExclusive: '2026-12-01',
    });

    const customLedger = LedgerResponseSchema.parse(
      await (
        await worker.fetch(
          new Request(
            'http://localhost/api/merchant/ledger?period=custom&startDate=2026-10-01&endDateExclusive=2026-12-01',
            { headers: { Cookie: cookie } },
          ),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(customLedger.recentDays).toBeNull();
    expect(customLedger.weeks).toBeNull();
    expect(customLedger.months).toBeNull();
    expect(customLedger.selectedBucketKey).toBeNull();
    expect(customLedger.heatmap?.window).toEqual(customLedger.window);

    // v2 GET /api/merchant/ledger/insight for recent_day, week, month + validation errors
    const recentRef = LedgerInsightResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger/insight?kind=recent_day&targetDate=2026-11-30', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(recentRef.kind).toBe('recent_day');
    expect(recentRef.totals?.paymentValue).toBe(8793000);
    expect(recentRef.sameWeekday).toBeNull();
    expect(recentRef.insight?.ctaLabel).toBe('Thử phương án cùng Moni');
    expect(recentRef.insight?.tone).toBe('positive');

    const recentPeak = LedgerInsightResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger/insight?kind=recent_day&targetDate=2026-11-28', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(recentPeak.insight?.segments.map((s) => s.text).join('')).toContain('cao nhất trong 7 ngày gần đây');

    const recentDown = LedgerInsightResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger/insight?kind=recent_day&targetDate=2026-11-29', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(recentDown.insight?.tone).toBe('constructive');

    const weekNewest = LedgerInsightResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger/insight?kind=week&startDate=2026-11-23', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(weekNewest.kind).toBe('week');
    expect(weekNewest.targetDate).toBeNull();
    expect(weekNewest.label).toBe('Doanh thu tuần 23/11 – 29/11');
    expect(weekNewest.insight?.ctaLabel).toBe('Thử phương án cho tuần tới');
    expect(weekNewest.insight?.tone).toBe('constructive');

    const weekPartial = LedgerInsightResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger/insight?kind=week&startDate=2026-11-30', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(weekPartial.insight?.tone).toBe('neutral');
    expect(weekPartial.window).toEqual({
      startLocalDate: '2026-11-30',
      endLocalDateExclusive: '2026-12-01',
    });

    const monthNewest = LedgerInsightResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger/insight?kind=month&month=2026-11', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(monthNewest.kind).toBe('month');
    expect(monthNewest.targetDate).toBeNull();
    expect(monthNewest.label).toBe('Doanh thu tháng 11');
    expect(monthNewest.insight?.ctaLabel).toBe('Khám phá phương án cho tháng tới');
    expect(monthNewest.insight?.tone).toBe('constructive');

    const monthPartial = LedgerInsightResponseSchema.parse(
      await (
        await worker.fetch(
          new Request('http://localhost/api/merchant/ledger/insight?kind=month&month=2026-06', {
            headers: { Cookie: cookie },
          }),
          baseEnv,
        )
      ).json(),
    ).data!;
    expect(monthPartial.insight?.tone).toBe('neutral');
    expect(monthPartial.window).toEqual({
      startLocalDate: '2026-06-04',
      endLocalDateExclusive: '2026-07-01',
    });

    // Validation errors -> 400 INVALID_INPUT
    for (const badInsightQs of [
      '',
      'kind=recent_day',
      'kind=same_weekday',
      'kind=week',
      'kind=month',
      'kind=week&startDate=2026-11-24', // Tuesday, not Monday
      'kind=recent_day&targetDate=2026-06-01', // outside snapshot start
      'kind=recent_day&targetDate=2026-12-05', // outside snapshot end
      'kind=week&startDate=2026-05-25', // outside snapshot start
      'kind=week&startDate=2026-12-07', // outside snapshot end
      'kind=month&month=2026-05', // outside snapshot start
      'kind=month&month=2026-12', // outside snapshot end
      'kind=month&month=2026-13', // invalid month
    ]) {
      const badRes = await worker.fetch(
        new Request(`http://localhost/api/merchant/ledger/insight?${badInsightQs}`, {
          headers: { Cookie: cookie },
        }),
        baseEnv,
      );
      expect(badRes.status).toBe(400);
      expect(ApiErrorSchema.parse(await badRes.json()).errorCode).toBe('INVALID_INPUT');
    }
  });

  it('enforces chat validation, model check, session isolation, and conversation listing', async () => {
    const sResA = await createSession();
    const cookieA = extractCookiePair(sResA.headers.get('Set-Cookie'));
    const sidA = cookieA.split('=')[1]!.split('.')[0]!;

    const sResB = await createSession();
    const cookieB = extractCookiePair(sResB.headers.get('Set-Cookie'));

    // Create conversation
    const convRes = await worker.fetch(
      new Request('http://localhost/api/conversations', {
        method: 'POST',
        headers: {
          Cookie: cookieA,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      }),
      baseEnv,
    );
    expect(convRes.status).toBe(200);
    const { conversationId } = CreateConversationResponseSchema.parse(await convRes.json());

    // Bad UUID -> 400
    const badUuidRes = await worker.fetch(
      new Request('http://localhost/api/conversations/not-a-uuid/messages', {
        method: 'POST',
        headers: {
          Cookie: cookieA,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientRequestId: crypto.randomUUID(),
          text: 'Xin chào',
        }),
      }),
      baseEnv,
    );
    expect(badUuidRes.status).toBe(400);

    // Invalid body -> 400
    const badBodyRes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: {
          Cookie: cookieA,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ clientRequestId: 'bad', text: '' }),
      }),
      baseEnv,
    );
    expect(badBodyRes.status).toBe(400);

    // Without OPENAI_API_KEY -> 503 MODEL_NOT_CONFIGURED
    const noModelRes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: {
          Cookie: cookieA,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientRequestId: crypto.randomUUID(),
          text: 'Hôm nay bán thế nào?',
        }),
      }),
      baseEnv,
    );
    expect(noModelRes.status).toBe(503);
    const noModelErr = ApiErrorSchema.parse(await noModelRes.json());
    expect(noModelErr.errorCode).toBe('MODEL_NOT_CONFIGURED');
    expect(noModelErr.retryable).toBe(false);

    // Seed a committed conversation under session A
    const ctxA = sessionRequestContext(baseEnv, sidA);
    const merchantRepo = createD1MerchantRepo(env.DB);
    const contextRepo = createD1ContextRepo(env.DB, merchantRepo);
    const commit = createCommitVerifiedTurn(contextRepo);
    const seededConvId = crypto.randomUUID();
    const promo = simulatePromotion(
      {
        scenarioId: crypto.randomUUID(),
        mode: 'targeted_retention',
        base: null,
        evidence: { kind: 'cohort', evidenceId: 'ev-1', N: 48, A: 50258.69 },
        overrides: { d: { value: 0.1, source: 'merchant_provided', rationale: null } },
        illustrativeMargin: false,
      },
      ctxA,
    ).data!;
    const outcome: VerifiedTurnOutcome = {
      status: 'partial',
      answerText: 'Nhóm khách có 48 người.',
      followUpQuestion: 'Bán hàng còn lãi khoảng bao nhiêu ạ?',
      suggestedQuestions: ['Nên nhắn gì để khách quay lại?', 'Làm sao biết ưu đãi có lời?'],
      limitations: ['Chưa biết bán hàng còn lãi bao nhiêu.'],
      assumptions: [],
      evidence: [],
      referencedPriorEvidence: [],
      recommendations: [{ text: 'Giảm 10%', evidenceIds: ['ev-1'], promoResult: promo }],
      trace: [
        {
          callId: 'c1',
          toolName: 'customers_at_risk',
          args: {},
          evidenceId: 'ev-1',
          status: 'success',
          errorCode: null,
          durationMs: 5,
          artifactVersion: ctxA.snapshot.version,
          reusedFrom: null,
        },
      ],
      compactEvidence: [],
      usage: { modelCalls: 1, toolCalls: 1, inputTokens: 10, outputTokens: 10, latencyMs: 15 },
    };
    const stateA = await contextRepo.loadConversation(ctxA, seededConvId);
    const seededRequestId = crypto.randomUUID();
    const committed = await commit(
      ctxA,
      {
        conversationId: seededConvId,
        clientRequestId: seededRequestId,
        text: 'Tìm nhóm khách lâu chưa quay lại',
      },
      stateA,
      outcome,
    );
    expect(committed.persisted).toBe(true);
    expect(committed.suggestedQuestions).toEqual(outcome.suggestedQuestions);
    const replayed = await contextRepo.findCommittedTurn(ctxA, seededConvId, seededRequestId);
    expect(replayed?.suggestedQuestions).toEqual(outcome.suggestedQuestions);

    // Replay the committed POST without calling the model.
    const postRes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${seededConvId}/messages`, {
        method: 'POST',
        headers: { Cookie: cookieA, Origin: 'http://localhost', 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientRequestId: seededRequestId, text: 'Tìm nhóm khách lâu chưa quay lại' }),
      }),
      { ...baseEnv, OPENAI_API_KEY: 'test-unused-on-replay' },
    );
    expect(postRes.status).toBe(200);
    expect(ChatTurnSchema.parse(await postRes.json()).suggestedQuestions).toEqual(outcome.suggestedQuestions);

    // Session A sees history (and trace/usage stripped)
    const histARes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${seededConvId}/messages`, {
        headers: { Cookie: cookieA },
      }),
      baseEnv,
    );
    expect(histARes.status).toBe(200);
    const histABody = MessageHistoryResponseSchema.parse(await histARes.json());
    expect(histABody.messages).toHaveLength(2);
    expect(histABody.messages[1]?.turn?.scenarioSnapshots).toHaveLength(1);
    expect(histABody.messages[1]?.turn?.suggestedQuestions).toEqual(outcome.suggestedQuestions);
    expect(histABody.messages[1]?.turn?.followUpQuestion).toBe(outcome.followUpQuestion);
    expect(histABody.messages[1]?.text).not.toContain(outcome.followUpQuestion);
    expect((histABody.messages[1]?.turn as Record<string, unknown>)?.trace).toBeUndefined();

    // Session A lists its conversation
    const listARes = await worker.fetch(
      new Request('http://localhost/api/conversations', {
        headers: { Cookie: cookieA },
      }),
      baseEnv,
    );
    expect(listARes.status).toBe(200);
    const listABody = ConversationListResponseSchema.parse(await listARes.json());
    expect(listABody.items.some((c) => c.conversationId === seededConvId)).toBe(true);

    // Session B gets 404 for Session A's conversation and empty list for its own
    const histBRes = await worker.fetch(
      new Request(`http://localhost/api/conversations/${seededConvId}/messages`, {
        headers: { Cookie: cookieB },
      }),
      baseEnv,
    );
    expect(histBRes.status).toBe(404);
    expect(ApiErrorSchema.parse(await histBRes.json()).errorCode).toBe('NOT_FOUND');

    const listBRes = await worker.fetch(
      new Request('http://localhost/api/conversations', {
        headers: { Cookie: cookieB },
      }),
      baseEnv,
    );
    expect(listBRes.status).toBe(200);
    const listBBody = ConversationListResponseSchema.parse(await listBRes.json());
    expect(listBBody.items.some((c) => c.conversationId === seededConvId)).toBe(false);
  });

  it('enforces origin guard, rate limits, and JSON 404 for unknown /api routes', async () => {
    // Evil origin -> 403
    const evilSessionRes = await worker.fetch(
      new Request('http://localhost/api/session', {
        method: 'POST',
        headers: { Origin: 'https://evil.example' },
      }),
      baseEnv,
    );
    expect(evilSessionRes.status).toBe(403);
    expect(ApiErrorSchema.parse(await evilSessionRes.json()).errorCode).toBe('FORBIDDEN_ORIGIN');

    // Vite dev origin allowed
    const viteRes = await worker.fetch(
      new Request('http://localhost/api/session', {
        method: 'POST',
        headers: { Origin: 'http://localhost:5173' },
      }),
      baseEnv,
    );
    expect(viteRes.status).toBe(200);
    const cookie = extractCookiePair(viteRes.headers.get('Set-Cookie'));

    // Rate limit on chat POST (limit = 2 -> 3rd returns 429)
    const limitedEnv: Env = { ...baseEnv, TURN_LIMIT_PER_SESSION_PER_HOUR: '2' };
    const convId = crypto.randomUUID();
    for (let i = 0; i < 2; i++) {
      const r = await worker.fetch(
        new Request(`http://localhost/api/conversations/${convId}/messages`, {
          method: 'POST',
          headers: {
            Cookie: cookie,
            Origin: 'http://localhost',
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            clientRequestId: crypto.randomUUID(),
            text: `Câu hỏi ${i}`,
          }),
        }),
        limitedEnv,
      );
      expect(r.status).toBe(503);
    }
    const third = await worker.fetch(
      new Request(`http://localhost/api/conversations/${convId}/messages`, {
        method: 'POST',
        headers: {
          Cookie: cookie,
          Origin: 'http://localhost',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientRequestId: crypto.randomUUID(),
          text: 'Câu hỏi 3',
        }),
      }),
      limitedEnv,
    );
    expect(third.status).toBe(429);
    const thirdErr = ApiErrorSchema.parse(await third.json());
    expect(thirdErr.errorCode).toBe('RATE_LIMITED');
    expect(thirdErr.retryable).toBe(true);

    // Unknown /api/nope -> JSON 404 (not HTML)
    const nopeRes = await worker.fetch(
      new Request('http://localhost/api/nope', {
        headers: { Cookie: cookie },
      }),
      baseEnv,
    );
    expect(nopeRes.status).toBe(404);
    expect(nopeRes.headers.get('Content-Type')).toContain('application/json');
    expect(ApiErrorSchema.parse(await nopeRes.json()).errorCode).toBe('NOT_FOUND');

    // Missing Origin + missing Sec-Fetch-Site -> 403; Sec-Fetch-Site: same-origin -> 200
    const noOriginRes = await worker.fetch(
      new Request('http://localhost/api/session', { method: 'POST' }),
      baseEnv,
    );
    expect(noOriginRes.status).toBe(403);
    const sameOriginRes = await worker.fetch(
      new Request('http://localhost/api/session', {
        method: 'POST',
        headers: { 'Sec-Fetch-Site': 'same-origin' },
      }),
      baseEnv,
    );
    expect(sameOriginRes.status).toBe(200);

    // Session create rate limit per IP
    const ipLimitEnv: Env = { ...baseEnv, SESSION_CREATE_LIMIT_PER_IP_PER_HOUR: '2' };
    for (let i = 0; i < 2; i++) {
      const okRes = await createSession(ipLimitEnv, { 'CF-Connecting-IP': '203.0.113.9' });
      expect(okRes.status).toBe(200);
    }
    const overIpRes = await createSession(ipLimitEnv, { 'CF-Connecting-IP': '203.0.113.9' });
    expect(overIpRes.status).toBe(429);
    expect(ApiErrorSchema.parse(await overIpRes.json()).errorCode).toBe('RATE_LIMITED');

    // Early snapshot selectedDate without 6-week baseline -> sameWeekday null + limited insight
    const earlyRes = await worker.fetch(
      new Request('http://localhost/api/merchant/ledger?period=today&selectedDate=2026-06-15', {
        headers: { Cookie: cookie },
      }),
      baseEnv,
    );
    expect(earlyRes.status).toBe(200);
    const earlyBody = LedgerResponseSchema.parse(await earlyRes.json());
    expect(earlyBody.data?.sameWeekday).toBeNull();
    expect(earlyBody.data?.insight?.tone).toBe('limited');

    // ASSETS binding fallback for non-API routes
    const assetsEnv: Env = {
      ...baseEnv,
      ASSETS: {
        fetch: async () => new Response('<html>SPA</html>', { status: 200 }),
      } as unknown as Fetcher,
    };
    const spaRes = await worker.fetch(new Request('http://localhost/doi-tac/tong-quan'), assetsEnv);
    expect(spaRes.status).toBe(200);
    expect(await spaRes.text()).toContain('SPA');
  });
});
