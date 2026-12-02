import type {
  StoreSummary,
  ToolName,
  ToolArgs,
  ToolOutput,
  ChatMessage,
  ChatEvent,
  CampaignDraft,
  CampaignStatus,
  SessionResponse,
  OverviewResponse,
  LedgerQuery,
  LedgerResponse,
  LedgerInsightResponse,
  LedgerInsightQuery,
  EntryContext,
  ConversationListResponse,
  MessageHistoryResponse,
  SendTurnBody,
  ChatTurn,
  ChatStreamEvent,
} from '@/contracts';
import { LedgerInsightQuerySchema } from '@/contracts';

/** Legacy bare date → same_weekday; validates the v2 query shape (one key per kind). */
export function normalizeLedgerInsightQuery(query: LedgerInsightQuery | string): LedgerInsightQuery {
  const q = LedgerInsightQuerySchema.parse(
    typeof query === 'string' ? { kind: 'same_weekday', targetDate: query } : query
  );
  const need =
    q.kind === 'week' ? q.startDate : q.kind === 'month' ? q.month : q.targetDate;
  if (!need) throw new Error(`LedgerInsightQuery kind=${q.kind} thiếu tham số`);
  return q;
}

/** Typed failure from the Moni merchant API (non-2xx ApiError body, network failure, or schema mismatch). */
export class MerchantApiError extends Error {
  constructor(
    readonly errorCode: string,
    message: string,
    readonly httpStatus: number | null,
    readonly retryable: boolean,
    readonly requestId: string | null,
  ) {
    super(message);
    this.name = 'MerchantApiError';
  }
}

export interface DataSource {
  getStores(): Promise<StoreSummary[]>;
  getTool<T extends ToolName>(
    storeId: string,
    tool: T,
    args?: ToolArgs<T>
  ): Promise<ToolOutput<T>>;
  streamChat(
    storeId: string,
    messages: ChatMessage[],
    signal?: AbortSignal
  ): AsyncIterable<ChatEvent>;
  approveCampaign(
    storeId: string,
    draft: CampaignDraft
  ): Promise<CampaignStatus>;

  // ---- Moni P0 merchant API (contracts/merchant-api.ts). Lead-owned signatures. ----
  // All methods parse responses with the Zod schemas and throw MerchantApiError on failure.
  /** POST /api/session — establishes the signed session cookie; returns snapshot metadata. */
  createSession(): Promise<SessionResponse>;
  /** GET /api/merchant/overview */
  getOverview(signal?: AbortSignal): Promise<OverviewResponse>;
  /** GET /api/merchant/ledger */
  getLedger(query: LedgerQuery, signal?: AbortSignal): Promise<LedgerResponse>;
  /**
   * GET /api/merchant/ledger/insight?kind=&targetDate=|startDate=|month=
   * v2: pass a LedgerInsightQuery. A bare date string is the legacy form (= kind same_weekday).
   */
  getLedgerInsight(
    query: LedgerInsightQuery | string,
    signal?: AbortSignal
  ): Promise<LedgerInsightResponse>;
  /** POST /api/conversations */
  createConversation(entryContext?: EntryContext): Promise<{ conversationId: string; requestId: string }>;
  /** GET /api/conversations */
  listConversations(cursor?: string | null): Promise<ConversationListResponse>;
  /** GET /api/conversations/:id/messages */
  getMessages(conversationId: string, cursor?: string | null): Promise<MessageHistoryResponse>;
  /** POST /api/conversations/:id/messages — final validated turn (no streaming in P0). */
  sendTurn(conversationId: string, body: SendTurnBody, signal?: AbortSignal): Promise<ChatTurn>;
  /**
   * POST /api/conversations/:id/messages/stream — streams ChatStreamEvent (steps, checking, answer_delta) to onEvent
   * as they arrive and resolves with the final ChatTurn (rejects with MerchantApiError on an `error` event / HTTP error).
   * Implementations may fall back to sendTurn (emitting only `final`) when streaming is unavailable.
   */
  sendTurnStream(
    conversationId: string,
    body: SendTurnBody,
    onEvent: (event: ChatStreamEvent) => void,
    signal?: AbortSignal
  ): Promise<ChatTurn>;
}
