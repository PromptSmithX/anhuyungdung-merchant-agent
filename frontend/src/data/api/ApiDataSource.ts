import { z } from 'zod';
import {
  ApiErrorSchema,
  ChatTurnSchema,
  ConversationListResponseSchema,
  CreateConversationBodySchema,
  CreateConversationResponseSchema,
  LedgerInsightResponseSchema,
  LedgerQuerySchema,
  LedgerResponseSchema,
  MessageHistoryResponseSchema,
  OverviewResponseSchema,
  SendTurnBodySchema,
  SessionResponseSchema,
  type ChatTurn,
  type ChatStreamEvent,
  type ConversationListResponse,
  type EntryContext,
  type LedgerInsightResponse,
  type LedgerInsightQuery,
  type LedgerQuery,
  type LedgerResponse,
  type MessageHistoryResponse,
  type OverviewResponse,
  type SendTurnBody,
  type SessionResponse,
} from '@/contracts';
import { MerchantApiError, normalizeLedgerInsightQuery, type DataSource } from '../DataSource';
import type {
  StoreSummary,
  ToolName,
  ToolArgs,
  ToolOutput,
  ChatMessage,
  ChatEvent,
  CampaignDraft,
  CampaignStatus,
} from '@/contracts';

function isAbortError(err: unknown): boolean {
  return (
    (err instanceof DOMException && err.name === 'AbortError') ||
    (err instanceof Error && err.name === 'AbortError')
  );
}

function extractRequestId(raw: unknown): string | null {
  if (raw && typeof raw === 'object' && 'requestId' in raw) {
    const val = (raw as { requestId?: unknown }).requestId;
    if (typeof val === 'string' && val.length > 0) return val;
  }
  return null;
}

export class ApiDataSource implements DataSource {
  private baseUrl: string;
  private inflightSession: Promise<SessionResponse> | null = null;

  constructor(baseUrl = import.meta.env.VITE_API_BASE ?? '') {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  async getStores(): Promise<StoreSummary[]> {
    const res = await fetch(`${this.baseUrl}/api/stores`);
    if (!res.ok) {
      throw new Error(`Failed to fetch stores: ${res.statusText}`);
    }
    return res.json();
  }

  async getTool<T extends ToolName>(
    storeId: string,
    tool: T,
    args?: ToolArgs<T>
  ): Promise<ToolOutput<T>> {
    const res = await fetch(`${this.baseUrl}/api/stores/${storeId}/tools/${tool}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(args ?? {}),
    });
    if (!res.ok) {
      throw new Error(`Failed to call tool ${tool}: ${res.statusText}`);
    }
    return res.json();
  }

  // eslint-disable-next-line require-yield
  async *streamChat(
    storeId: string,
    messages: ChatMessage[],
    signal?: AbortSignal
  ): AsyncIterable<ChatEvent> {
    void storeId;
    void messages;
    void signal;
    throw new Error('Not implemented: API data source chat stream');
  }

  async approveCampaign(
    storeId: string,
    draft: CampaignDraft
  ): Promise<CampaignStatus> {
    const res = await fetch(`${this.baseUrl}/api/stores/${storeId}/campaigns/${draft.id}/approve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(draft),
    });
    if (!res.ok) {
      throw new Error(`Failed to approve campaign: ${res.statusText}`);
    }
    return res.json();
  }

  // ---- Moni P0 merchant API ----

  private async requestJson<T>(
    path: string,
    schema: z.ZodType<T, z.ZodTypeDef, unknown>,
    options: {
      method?: 'GET' | 'POST';
      body?: unknown;
      signal?: AbortSignal;
      allowSessionRetry?: boolean;
    } = {},
    isRetry = false
  ): Promise<T> {
    const { method = 'GET', body, signal, allowSessionRetry = true } = options;
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }

    let res: Response;
    try {
      res = await fetch(`${this.baseUrl}${path}`, {
        method,
        credentials: 'include',
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      });
    } catch (err) {
      if (signal?.aborted || isAbortError(err)) {
        throw err;
      }
      throw new MerchantApiError('NETWORK', 'Không kết nối được máy chủ', null, true, null);
    }

    if (res.status === 401 && allowSessionRetry && !isRetry) {
      await this.ensureSession();
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      return this.requestJson(path, schema, options, true);
    }

    let raw: unknown;
    try {
      raw = await res.json();
    } catch {
      raw = null;
    }

    if (!res.ok) {
      const apiErr = ApiErrorSchema.safeParse(raw);
      if (apiErr.success) {
        throw new MerchantApiError(
          apiErr.data.errorCode,
          apiErr.data.message,
          res.status,
          apiErr.data.retryable,
          apiErr.data.requestId
        );
      }
      throw new MerchantApiError(
        'HTTP_ERROR',
        `Lỗi máy chủ (${res.status})`,
        res.status,
        res.status >= 500,
        extractRequestId(raw)
      );
    }

    if (raw === null) {
      throw new MerchantApiError(
        'BAD_RESPONSE',
        'Dữ liệu phản hồi không hợp lệ',
        res.status,
        false,
        null
      );
    }

    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
      throw new MerchantApiError(
        'BAD_RESPONSE',
        'Dữ liệu phản hồi không đúng định dạng',
        res.status,
        false,
        extractRequestId(raw)
      );
    }
    return parsed.data;
  }

  private ensureSession(): Promise<SessionResponse> {
    if (!this.inflightSession) {
      this.inflightSession = this.createSession().finally(() => {
        this.inflightSession = null;
      });
    }
    return this.inflightSession;
  }

  createSession(): Promise<SessionResponse> {
    return this.requestJson('/api/session', SessionResponseSchema, {
      method: 'POST',
      allowSessionRetry: false,
    });
  }

  getOverview(signal?: AbortSignal): Promise<OverviewResponse> {
    return this.requestJson('/api/merchant/overview', OverviewResponseSchema, {
      method: 'GET',
      signal,
    });
  }

  getLedger(query: LedgerQuery, signal?: AbortSignal): Promise<LedgerResponse> {
    const validated = LedgerQuerySchema.parse(query);
    const params = new URLSearchParams({ period: validated.period });
    if (validated.startDate) params.set('startDate', validated.startDate);
    if (validated.endDateExclusive) params.set('endDateExclusive', validated.endDateExclusive);
    if (validated.selectedDate) params.set('selectedDate', validated.selectedDate);
    return this.requestJson(`/api/merchant/ledger?${params.toString()}`, LedgerResponseSchema, {
      method: 'GET',
      signal,
    });
  }

  getLedgerInsight(
    query: LedgerInsightQuery | string,
    signal?: AbortSignal
  ): Promise<LedgerInsightResponse> {
    const q = normalizeLedgerInsightQuery(query);
    const params = new URLSearchParams({ kind: q.kind });
    if (q.targetDate) params.set('targetDate', q.targetDate);
    if (q.startDate) params.set('startDate', q.startDate);
    if (q.month) params.set('month', q.month);
    return this.requestJson(
      `/api/merchant/ledger/insight?${params.toString()}`,
      LedgerInsightResponseSchema,
      { method: 'GET', signal }
    );
  }

  createConversation(
    entryContext?: EntryContext
  ): Promise<{ conversationId: string; requestId: string }> {
    const payload = CreateConversationBodySchema.parse(
      entryContext ? { entryContext } : {}
    );
    return this.requestJson('/api/conversations', CreateConversationResponseSchema, {
      method: 'POST',
      body: payload,
    });
  }

  listConversations(cursor?: string | null): Promise<ConversationListResponse> {
    const params = new URLSearchParams();
    if (cursor) params.set('cursor', cursor);
    const qs = params.toString();
    return this.requestJson(
      `/api/conversations${qs ? `?${qs}` : ''}`,
      ConversationListResponseSchema,
      { method: 'GET' }
    );
  }

  getMessages(conversationId: string, cursor?: string | null): Promise<MessageHistoryResponse> {
    const params = new URLSearchParams();
    if (cursor) params.set('cursor', cursor);
    const qs = params.toString();
    return this.requestJson(
      `/api/conversations/${encodeURIComponent(conversationId)}/messages${qs ? `?${qs}` : ''}`,
      MessageHistoryResponseSchema,
      { method: 'GET' }
    );
  }

  sendTurn(
    conversationId: string,
    body: SendTurnBody,
    signal?: AbortSignal
  ): Promise<ChatTurn> {
    const payload = SendTurnBodySchema.parse(body);
    return this.requestJson(
      `/api/conversations/${encodeURIComponent(conversationId)}/messages`,
      ChatTurnSchema,
      {
        method: 'POST',
        body: payload,
        signal,
      }
    );
  }

  // Lead stub (Wave 0): non-streaming fallback. Worker F replaces with the real implementation.
  async sendTurnStream(
    conversationId: string,
    body: SendTurnBody,
    onEvent: (event: ChatStreamEvent) => void,
    signal?: AbortSignal
  ): Promise<ChatTurn> {
    const turn = await this.sendTurn(conversationId, body, signal);
    onEvent({ type: 'final', turn });
    return turn;
  }
}
