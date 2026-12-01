import { assertFiniteDeep } from '../domain/metrics';
import { ScopeError } from '../domain/ports';
import type {
  ContextRepo,
  MerchantRepo,
  StoredMessage,
  StoredAssumption,
  StoredRecommendation,
  CompactEvidence,
} from '../domain/ports';
import type { RequestContext } from '../domain/context';

export function createD1ContextRepo(db: D1Database, merchantRepo: MerchantRepo): ContextRepo {
  async function scope(ctx: RequestContext, id: string): Promise<boolean> {
    const row = await db
      .prepare('SELECT merchant_id, owner_session_id FROM ai_conversation WHERE conversation_id = ?')
      .bind(id)
      .first<{ merchant_id: string; owner_session_id: string }>();
    if (row && (row.merchant_id !== ctx.merchantId || row.owner_session_id !== ctx.sessionId)) {
      throw new ScopeError('Conversation is outside the current scope');
    }
    return !!row;
  }
  async function history(ctx: RequestContext, id: string) {
    await scope(ctx, id);
    const [messages, assumptions, recommendations] = await Promise.all([
      db
        .prepare(
          'SELECT * FROM ai_message WHERE conversation_id = ? AND merchant_id = ? ORDER BY sequence_no',
        )
        .bind(id, ctx.merchantId)
        .all<Record<string, unknown>>(),
      db
        .prepare(
          `SELECT * FROM ai_assumption WHERE conversation_id = ? AND merchant_id = ?
           ORDER BY created_at, rowid`,
        )
        .bind(id, ctx.merchantId)
        .all<Record<string, unknown>>(),
      db
        .prepare(
          'SELECT * FROM ai_recommendation WHERE conversation_id = ? AND merchant_id = ? ORDER BY rowid DESC',
        )
        .bind(id, ctx.merchantId)
        .all<Record<string, unknown>>(),
    ]);
    return {
      messages: messages.results.map(message),
      assumptions: assumptions.results.map(assumption),
      recommendations: recommendations.results.map(recommendation),
    };
  }
  return {
    async loadConversation(ctx, id) {
      const exists = await scope(ctx, id);
      const merchant = await merchantRepo.getMerchant(ctx.merchantId);
      if (!merchant) throw new Error('Merchant not found');
      const all = await history(ctx, id);
      const recentMessages = all.messages.slice(-12);
      const scenarios = all.recommendations.filter((r) => r.scenarioId !== null).slice(0, 10);
      const latest = [...recentMessages].reverse().find((m) => m.role === 'assistant');
      const activeScenario =
        scenarios.find((r) => r.scenarioId === latest?.contextSnapshot?.activeScenarioId) ??
        scenarios[0] ??
        null;
      const evidence = new Map<string, CompactEvidence>();
      for (const m of [...recentMessages].reverse()) {
        if (m.role !== 'assistant') continue;
        for (const e of m.contextSnapshot?.evidence ?? []) {
          if (e.artifactVersion === ctx.snapshot.version && !evidence.has(e.evidenceId))
            evidence.set(e.evidenceId, e);
        }
      }
      return {
        conversationId: id,
        exists,
        lastSequenceNo: all.messages.at(-1)?.sequenceNo ?? 0,
        recentMessages,
        scenarios,
        activeScenario,
        unresolvedAssumptions: all.assumptions.filter((a) => !a.resolvedAt),
        priorEvidence: [...evidence.values()],
        merchant,
      };
    },
    async findCommittedTurn(ctx, id, requestId) {
      const { messages } = await history(ctx, id);
      const user = messages.find((m) => m.role === 'user' && m.clientRequestId === requestId);
      const result = messages.find(
        (m) => m.role === 'assistant' && m.sequenceNo === (user?.sequenceNo ?? -2) + 1,
      )?.contextSnapshot?.turnResult;
      return result ? { ...result, persisted: true } : null;
    },
    listHistory: history,
    async commitTurn(ctx, c) {
      try {
        assertFiniteDeep(c);
        await scope(ctx, c.conversationId);
        const statements: D1PreparedStatement[] = [];
        statements.push(
          c.createConversation
            ? db
                .prepare('INSERT INTO ai_conversation VALUES (?, ?, ?, ?, ?)')
                .bind(c.conversationId, ctx.merchantId, ctx.sessionId, c.now, c.now)
            : db
                .prepare(
                  `UPDATE ai_conversation SET updated_at = ?
                   WHERE conversation_id = ? AND merchant_id = ? AND owner_session_id = ?`,
                )
                .bind(c.now, c.conversationId, ctx.merchantId, ctx.sessionId),
        );
        if (!c.createConversation)
          statements.push(db.prepare("SELECT CASE WHEN changes() = 0 THEN json('guard') END").bind());
        statements.push(
          db
            .prepare('INSERT INTO ai_message VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(
              c.userMessage.messageId,
              c.conversationId,
              ctx.merchantId,
              'user',
              c.expectedLastSequenceNo + 1,
              c.userMessage.clientRequestId,
              c.userMessage.content,
              null,
              null,
              c.now,
            ),
        );
        statements.push(
          db
            .prepare('INSERT INTO ai_message VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
            .bind(
              c.assistantMessage.messageId,
              c.conversationId,
              ctx.merchantId,
              'assistant',
              c.expectedLastSequenceNo + 2,
              null,
              c.assistantMessage.content,
              JSON.stringify(c.assistantMessage.contextSnapshot),
              c.assistantMessage.dataAsOf,
              c.now,
            ),
        );
        for (const a of c.newAssumptions) {
          statements.push(
            db
              .prepare('INSERT INTO ai_assumption VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(
                a.assumptionId,
                c.conversationId,
                ctx.merchantId,
                a.scenarioId,
                a.originMessageId,
                a.parameter,
                a.unit,
                a.source,
                JSON.stringify(a.assumedValue),
                a.rationale,
                null,
                null,
                null,
                a.createdAt,
              ),
          );
        }
        for (const a of c.resolvedAssumptions) {
          statements.push(
            db
              .prepare(
                `UPDATE ai_assumption SET actual_value_json = ?, resolved_by_message_id = ?, resolved_at = ?
                 WHERE assumption_id = ? AND conversation_id = ? AND merchant_id = ? AND resolved_at IS NULL`,
              )
              .bind(
                JSON.stringify(a.actualValue),
                a.resolvedByMessageId,
                c.now,
                a.assumptionId,
                c.conversationId,
                ctx.merchantId,
              ),
          );
          statements.push(db.prepare("SELECT CASE WHEN changes() = 0 THEN json('guard') END").bind());
        }
        for (const r of c.recommendations) {
          statements.push(
            db
              .prepare('INSERT INTO ai_recommendation VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
              .bind(
                r.recommendationId,
                c.conversationId,
                ctx.merchantId,
                r.messageId,
                r.scenarioId,
                r.previousScenarioId,
                r.text,
                r.scenario === null ? null : JSON.stringify(r.scenario),
                JSON.stringify(r.evidence),
                r.formulaVersion,
                'validated',
                r.createdAt,
              ),
          );
        }
        await db.batch(statements);
        return { ok: true };
      } catch (error) {
        if (error instanceof ScopeError) throw error;
        const message = String(error);
        const conversationConflict = /UNIQUE constraint failed: ai_conversation\.(?:merchant_id, )?/.test(
          message,
        );
        const messageConflict = message.includes('UNIQUE constraint failed: ai_message.conversation_id,') &&
          /ai_message\.(sequence_no|client_request_id)/.test(message);
        const conflict = conversationConflict || messageConflict;
        return {
          ok: false,
          reason: conflict ? 'conflict' : 'error',
          message: 'Could not persist turn',
        };
      }
    },
  };
}

function message(r: Record<string, unknown>): StoredMessage {
  return {
    messageId: String(r.message_id),
    role: r.role as StoredMessage['role'],
    sequenceNo: Number(r.sequence_no),
    content: String(r.content),
    clientRequestId: r.client_request_id as string | null,
    contextSnapshot: r.context_snapshot ? JSON.parse(String(r.context_snapshot)) : null,
    dataAsOf: r.data_as_of as string | null,
    createdAt: String(r.created_at),
  };
}
function assumption(r: Record<string, unknown>): StoredAssumption {
  return {
    assumptionId: String(r.assumption_id),
    conversationId: String(r.conversation_id),
    scenarioId: String(r.scenario_id),
    originMessageId: String(r.origin_message_id),
    parameter: String(r.parameter),
    unit: String(r.unit),
    source: r.source as StoredAssumption['source'],
    assumedValue: JSON.parse(String(r.assumed_value_json)),
    rationale: String(r.rationale),
    actualValue: r.actual_value_json === null ? null : JSON.parse(String(r.actual_value_json)),
    resolvedByMessageId: r.resolved_by_message_id as string | null,
    resolvedAt: r.resolved_at as string | null,
    createdAt: String(r.created_at),
  };
}
function recommendation(r: Record<string, unknown>): StoredRecommendation {
  return {
    recommendationId: String(r.recommendation_id),
    conversationId: String(r.conversation_id),
    messageId: String(r.message_id),
    scenarioId: r.scenario_id as string | null,
    previousScenarioId: r.previous_scenario_id as string | null,
    text: String(r.recommendation_text),
    scenario: r.scenario_json ? JSON.parse(String(r.scenario_json)) : null,
    evidence: JSON.parse(String(r.evidence_json)),
    formulaVersion: r.formula_version as string | null,
    createdAt: String(r.created_at),
  };
}
