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

export class InvalidCursorError extends Error {
  readonly code = 'INVALID_INPUT';
}

export interface ConversationSummaryItem {
  conversationId: string;
  title: string;
  lastMessageAt: string;
  messageCount: number;
}

export interface ScopedContextRepo extends ContextRepo {
  listConversations(
    ctx: RequestContext,
    opts?: { cursor?: string | null; limit?: number },
  ): Promise<{ items: ConversationSummaryItem[]; nextCursor: string | null }>;
  listMessagesPage(
    ctx: RequestContext,
    conversationId: string,
    opts?: { cursor?: string | null; limit?: number },
  ): Promise<{ messages: StoredMessage[]; nextCursor: string | null } | null>;
}

function encodeB64Url(text: string): string {
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function decodeB64Url(token: string): string {
  const normalized = token.replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4 === 0 ? '' : '='.repeat(4 - (normalized.length % 4));
  return atob(normalized + pad);
}

function parseConversationCursor(cursor: string): { updatedAt: string; conversationId: string } {
  try {
    const raw = decodeB64Url(cursor);
    const sep = raw.indexOf('|');
    if (sep <= 0) throw new Error('Bad cursor');
    const updatedAt = raw.slice(0, sep);
    const conversationId = raw.slice(sep + 1);
    if (!updatedAt || !conversationId) throw new Error('Bad cursor');
    return { updatedAt, conversationId };
  } catch {
    throw new InvalidCursorError('Con trỏ phân trang không hợp lệ.');
  }
}

function parseSequenceCursor(cursor: string): number {
  try {
    const raw = decodeB64Url(cursor);
    const seq = Number(raw);
    if (!Number.isSafeInteger(seq) || seq < 1) throw new Error('Bad sequence cursor');
    return seq;
  } catch {
    throw new InvalidCursorError('Con trỏ phân trang không hợp lệ.');
  }
}

export function createD1ContextRepo(db: D1Database, merchantRepo: MerchantRepo): ScopedContextRepo {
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
    async listConversations(ctx, opts = {}) {
      const limit = Math.max(1, Math.min(50, Math.floor(opts.limit ?? 20)));
      const parsed = opts.cursor ? parseConversationCursor(opts.cursor) : null;
      const whereCursor = parsed
        ? 'AND (c.updated_at < ? OR (c.updated_at = ? AND c.conversation_id < ?))'
        : '';
      const bindings: unknown[] = [ctx.merchantId, ctx.sessionId];
      if (parsed) bindings.push(parsed.updatedAt, parsed.updatedAt, parsed.conversationId);
      bindings.push(limit + 1);

      const res = await db
        .prepare(
          `SELECT
             c.conversation_id,
             c.updated_at,
             COUNT(m.message_id) AS message_count,
             (
               SELECT m1.content
               FROM ai_message m1
               WHERE m1.conversation_id = c.conversation_id
                 AND m1.merchant_id = c.merchant_id
                 AND m1.role = 'user'
               ORDER BY m1.sequence_no ASC
               LIMIT 1
             ) AS first_user_message
           FROM ai_conversation c
           LEFT JOIN ai_message m
             ON m.conversation_id = c.conversation_id
            AND m.merchant_id = c.merchant_id
           WHERE c.merchant_id = ? AND c.owner_session_id = ? ${whereCursor}
           GROUP BY c.conversation_id, c.updated_at
           ORDER BY c.updated_at DESC, c.conversation_id DESC
           LIMIT ?`,
        )
        .bind(...bindings)
        .all<{
          conversation_id: string;
          updated_at: string;
          message_count: number;
          first_user_message: string | null;
        }>();

      const hasMore = res.results.length > limit;
      const page = res.results.slice(0, limit);
      const items: ConversationSummaryItem[] = page.map((r) => {
        const raw = (r.first_user_message ?? '').trim();
        const title = raw.length > 60 ? raw.slice(0, 60) : raw;
        return {
          conversationId: r.conversation_id,
          title,
          lastMessageAt: r.updated_at,
          messageCount: Number(r.message_count),
        };
      });
      const last = page.at(-1);
      const nextCursor =
        hasMore && last ? encodeB64Url(`${last.updated_at}|${last.conversation_id}`) : null;
      return { items, nextCursor };
    },
    async listMessagesPage(ctx, id, opts = {}) {
      const exists = await scope(ctx, id);
      if (!exists) return null;
      const limit = Math.max(1, Math.min(100, Math.floor(opts.limit ?? 50)));
      const afterSeq = opts.cursor ? parseSequenceCursor(opts.cursor) : null;
      const whereCursor = afterSeq !== null ? 'AND sequence_no > ?' : '';
      const bindings: unknown[] = [id, ctx.merchantId];
      if (afterSeq !== null) bindings.push(afterSeq);
      bindings.push(limit + 1);

      const res = await db
        .prepare(
          `SELECT * FROM ai_message
           WHERE conversation_id = ? AND merchant_id = ? ${whereCursor}
           ORDER BY sequence_no ASC
           LIMIT ?`,
        )
        .bind(...bindings)
        .all<Record<string, unknown>>();

      const hasMore = res.results.length > limit;
      const page = res.results.slice(0, limit).map(message);
      const last = page.at(-1);
      const nextCursor = hasMore && last ? encodeB64Url(String(last.sequenceNo)) : null;
      return { messages: page, nextCursor };
    },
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
