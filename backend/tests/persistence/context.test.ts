import { env } from 'cloudflare:workers';
import { beforeEach, describe, expect, it } from 'vitest';
import { createD1ContextRepo } from '../../src/repositories/context.repo';
import { createD1MerchantRepo } from '../../src/repositories/merchant.repo';
import { createCommitVerifiedTurn } from '../../src/agent/turn-persistence';
import { buildContextInput } from '../../src/agent/context-loader';
import { simulatePromotion } from '../../src/services/promotion-simulation';
import { ScopeError } from '../../src/domain/ports';
import type { VerifiedTurnOutcome } from '../../src/domain/ports';
import { ctx } from '../helpers/customer-fixture';

const repo = createD1ContextRepo(env.DB, createD1MerchantRepo(env.DB));
const commit = createCommitVerifiedTurn(repo);
const outcome = (promo: ReturnType<typeof simulatePromotion>['data']): VerifiedTurnOutcome => ({
  status: 'success',
  answerText: 'KÃ¡ÂºÂ¿t quÃ¡ÂºÂ£',
  followUpQuestion: null,
  suggestedQuestions: [],
  limitations: [],
  assumptions: [],
  evidence: [],
  referencedPriorEvidence: [],
  recommendations: promo ? [{ text: 'Ã„ÂÃ¡Â»Â xuÃ¡ÂºÂ¥t', evidenceIds: ['e'], promoResult: promo }] : [],
  trace: [],
  compactEvidence: [
    {
      evidenceId: 'e',
      toolName: 'customers_at_risk',
      toolVersion: '1',
      artifactVersion: ctx.snapshot.version,
      normalizedArgs: {},
      status: 'success',
      keyValues: { N: 100 },
    },
  ],
  usage: {
    modelCalls: 0,
    toolCalls: 0,
    inputTokens: 0,
    outputTokens: 0,
    latencyMs: 0,
  },
});
const first = () =>
  simulatePromotion(
    {
      scenarioId: 's1',
      mode: 'targeted_retention',
      base: null,
      evidence: { kind: 'cohort', evidenceId: 'e', N: 100, A: 100000 },
      overrides: {
        d: { value: 0.05, source: 'merchant_provided', rationale: null },
      },
      illustrativeMargin: false,
    },
    ctx,
  ).data!;

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare('DELETE FROM ai_assumption'),
    env.DB.prepare('DELETE FROM ai_recommendation'),
    env.DB.prepare('DELETE FROM ai_message'),
    env.DB.prepare('DELETE FROM ai_conversation'),
    env.DB.prepare('DELETE FROM dim_merchant'),
    env.DB.prepare(
      "INSERT INTO dim_merchant VALUES ('m', 'CÃ¡Â»Â­a hÃƒÂ ng', 'cafe', 'Asia/Ho_Chi_Minh', 6, 21, '{}', 'now')",
    ),
  ]);
});

describe('conversation persistence', () => {
  it('resolves the old margin while preserving the original scenario and carrying evidence forward', async () => {
    const promo = first();
    const state = await repo.loadConversation(ctx, 'c');
    const t1 = await commit(
      ctx,
      { conversationId: 'c', clientRequestId: 'r1', text: 'MÃ¡Â»â„¢t' },
      state,
      outcome(promo),
    );
    expect(t1.persisted).toBe(true);
    const before = await env.DB.prepare('SELECT scenario_json FROM ai_recommendation WHERE scenario_id = ?')
      .bind('s1')
      .first();
    const second = simulatePromotion(
      {
        scenarioId: 's2',
        mode: null,
        base: promo.scenario,
        evidence: null,
        overrides: {
          m: { value: 0.3, source: 'merchant_provided', rationale: null },
        },
        illustrativeMargin: false,
      },
      ctx,
    ).data!;
    const loaded = await repo.loadConversation(ctx, 'c');
    const t2 = await commit(
      ctx,
      { conversationId: 'c', clientRequestId: 'r2', text: 'Hai' },
      loaded,
      outcome(second),
    );
    expect(t2.persisted).toBe(true);
    const history = await repo.listHistory(ctx, 'c');
    const margin = history.assumptions.find((a) => a.scenarioId === 's1' && a.parameter === 'm');
    expect(margin).toMatchObject({
      actualValue: 0.3,
      resolvedByMessageId: t2.userMessageId,
    });
    expect(
      history.assumptions
        .filter((a) => a.scenarioId === 's2' && ['b', 'r'].includes(a.parameter))
        .map((a) => a.source),
    ).toEqual(['assumed', 'assumed']);
    const after = await env.DB.prepare('SELECT scenario_json FROM ai_recommendation WHERE scenario_id = ?')
      .bind('s1')
      .first();
    expect(after).toEqual(before);
    const final = await repo.loadConversation(ctx, 'c');
    expect(final.lastSequenceNo).toBe(4);
    expect(final.activeScenario?.scenarioId).toBe('s2');
    expect(final.priorEvidence.map((e) => e.evidenceId)).toEqual(['e']);
    expect(JSON.stringify(buildContextInput(final, ctx))).toContain('2026-11-30');
    expect(JSON.stringify(buildContextInput(final, ctx))).toContain('s2');
  });

  it('replays duplicate requests', async () => {
    const state = await repo.loadConversation(ctx, 'c');
    const input = { conversationId: 'c', clientRequestId: 'r1', text: 'MÃ¡Â»â„¢t' };
    const result = await commit(ctx, input, state, outcome(null));
    expect(await commit(ctx, input, state, outcome(null))).toEqual(result);
    expect((await repo.listHistory(ctx, 'c')).messages).toHaveLength(2);
  });

  it('returns a retry message for a stale turn', async () => {
    const state = await repo.loadConversation(ctx, 'c');
    const input = { conversationId: 'c', clientRequestId: 'r1', text: 'First' };
    await commit(ctx, input, state, outcome(first()));
    const stale = await commit(ctx, { ...input, clientRequestId: 'r2' }, state, {
      ...outcome(first()), suggestedQuestions: ['Nên làm gì tiếp?'],
    });
    expect(stale.errorCode).toBe('CONVERSATION_CONFLICT');
    expect(stale.answerText).toBe(
      'Chưa lưu được câu trả lời do hội thoại vừa thay đổi hoặc lỗi lưu trữ. Vui lòng gửi lại.',
    );
    expect(stale.verifiedEvidence).toEqual([]);
    expect(stale.scenarioSnapshots).toEqual([]);
    expect(stale.suggestedQuestions).toEqual([]);
    expect((await repo.listHistory(ctx, 'c')).messages).toHaveLength(2);
  });

  it('rolls back the entire batch when an assumption cannot be resolved', async () => {
    const state = await repo.loadConversation(ctx, 'c');
    await commit(
      ctx,
      { conversationId: 'c', clientRequestId: 'r1', text: 'MÃ¡Â»â„¢t' },
      state,
      outcome(first()),
    );
    const before = await repo.listHistory(ctx, 'c');
    const result = await repo.commitTurn(ctx, {
      conversationId: 'c',
      createConversation: false,
      expectedLastSequenceNo: 2,
      now: 'later',
      userMessage: { messageId: 'u2', clientRequestId: 'r2', content: 'Hai' },
      assistantMessage: {
        messageId: 'a2',
        content: 'Hai',
        dataAsOf: ctx.snapshot.dataAsOf,
        contextSnapshot: before.messages[1]!.contextSnapshot!,
      },
      newAssumptions: [],
      recommendations: [],
      resolvedAssumptions: [
        {
          assumptionId: 'missing',
          actualValue: 0.3,
          resolvedByMessageId: 'u2',
        },
      ],
    });
    expect(result.ok).toBe(false);
    expect(await repo.listHistory(ctx, 'c')).toEqual(before);
    const row = await env.DB.prepare('SELECT updated_at FROM ai_conversation WHERE conversation_id = ?')
      .bind('c')
      .first();
    expect(row?.updated_at).not.toBe('later');
  });

  it('commits only one of two concurrent turns based on the same sequence', async () => {
    await commit(
      ctx,
      { conversationId: 'c', clientRequestId: 'seed', text: 'Seed' },
      await repo.loadConversation(ctx, 'c'),
      outcome(null),
    );
    const state = await repo.loadConversation(ctx, 'c');
    const results = await Promise.all(
      ['r1', 'r2'].map((clientRequestId) =>
        commit(ctx, { conversationId: 'c', clientRequestId, text: 'Next' }, state, outcome(null)),
      ),
    );
    expect(results.filter((r) => r.persisted)).toHaveLength(1);
    expect(results.filter((r) => r.errorCode === 'CONVERSATION_CONFLICT')).toHaveLength(1);
    expect((await repo.listHistory(ctx, 'c')).messages).toHaveLength(4);
  });
  it('limits recent history and includes concrete presets in the developer context', async () => {
    for (let i = 0; i < 7; i++) {
      const state = await repo.loadConversation(ctx, 'c');
      const result = await commit(
        ctx,
        { conversationId: 'c', clientRequestId: `r${i}`, text: `Turn ${i}` },
        state,
        outcome(null),
      );
      expect(result.persisted).toBe(true);
    }
    const state = await repo.loadConversation(ctx, 'c');
    expect(state.recentMessages).toHaveLength(12);
    expect(state.recentMessages[0]?.content).toBe('Turn 1');
    const input = buildContextInput(state, ctx);
    expect(input).toHaveLength(13);
    expect(JSON.stringify(input[0])).toContain('last_30_days');
    expect(JSON.stringify(input[0])).toContain(ctx.snapshot.referenceLocalDate);
  });
  it('caps context to the ten newest assumptions and eight newest evidence items', async () => {
    await commit(
      ctx,
      { conversationId: 'c', clientRequestId: 'seed', text: 'Seed' },
      await repo.loadConversation(ctx, 'c'),
      outcome(first()),
    );
    const state = await repo.loadConversation(ctx, 'c');
    const assumption = state.unresolvedAssumptions[0]!;
    const evidence = state.priorEvidence[0]!;
    state.unresolvedAssumptions = Array.from({ length: 12 }, (_, i) => ({
      ...assumption,
      parameter: `parameter-${i}`,
    }));
    state.priorEvidence = Array.from({ length: 10 }, (_, i) => ({
      ...evidence,
      evidenceId: `evidence-${i}`,
    }));
    const developer = JSON.stringify(buildContextInput(state, ctx)[0]);
    expect(developer).not.toContain('parameter-0');
    expect(developer).toContain('parameter-2');
    expect(developer).toContain('parameter-11');
    expect(developer).toContain('evidence-0');
    expect(developer).toContain('evidence-7');
    expect(developer).not.toContain('evidence-8');
  });

  it('enforces session and merchant scope on every read', async () => {
    await commit(
      ctx,
      { conversationId: 'c', clientRequestId: 'r1', text: 'MÃ¡Â»â„¢t' },
      await repo.loadConversation(ctx, 'c'),
      outcome(null),
    );
    for (const other of [
      { ...ctx, sessionId: 'other' },
      { ...ctx, merchantId: 'other' },
    ]) {
      await expect(repo.loadConversation(other, 'c')).rejects.toBeInstanceOf(ScopeError);
      await expect(repo.findCommittedTurn(other, 'c', 'r1')).rejects.toBeInstanceOf(ScopeError);
      await expect(repo.listHistory(other, 'c')).rejects.toBeInstanceOf(ScopeError);
    }
    expect(
      (await repo.loadConversation({ ...ctx, snapshot: { ...ctx.snapshot, version: 'other' } }, 'c'))
        .priorEvidence,
    ).toEqual([]);
  });
});
