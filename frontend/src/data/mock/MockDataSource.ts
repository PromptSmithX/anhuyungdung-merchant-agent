import { z } from 'zod';
import {
  ChatMessageDTOSchema,
  ChatTurnSchema,
  ConversationListResponseSchema,
  EntryContextSchema,
  LedgerInsightResponseSchema,
  LedgerQuerySchema,
  LedgerResponseSchema,
  LocalDateSchema,
  MessageHistoryResponseSchema,
  OverviewResponseSchema,
  SendTurnBodySchema,
  SessionResponseSchema,
  type ChatMessageDTO,
  type ChatStep,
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
import {
  StoreSummarySchema,
  type StoreSummary,
  type ToolName,
  type ToolArgs,
  type ToolOutput,
  toolSchemas,
  type ChatMessage,
  type ChatEvent,
  ChatEventSchema,
  type CampaignDraft,
  CampaignDraftSchema,
  type CampaignStatus,
} from '@/contracts';

interface MockDataSourceOptions {
  minDelay?: number;
  maxDelay?: number;
  disableDelay?: boolean;
}

interface ChatScriptItem {
  id: string;
  keywords: string[];
  events: ChatEvent[];
}

interface ChatScriptsFile {
  scripts: ChatScriptItem[];
  defaultScript: {
    id: string;
    events: ChatEvent[];
  };
}

interface MockChatTurnsFile {
  turns: Array<{
    match: string[];
    turn: ChatTurn;
  }>;
  fallback: ChatTurn;
}

interface MockConversationRecord {
  conversationId: string;
  title: string;
  lastMessageAt: string;
  messages: ChatMessageDTO[];
}

// Eager load all fixtures using Vite glob import
const fixtureModules = import.meta.glob('./fixtures/**/*.json', {
  eager: true,
}) as Record<string, { default?: unknown } | unknown>;

function extractModuleData(mod: unknown): unknown {
  if (mod && typeof mod === 'object' && 'default' in mod) {
    return (mod as { default: unknown }).default;
  }
  return mod;
}

function getRawFixture(relPath: string): unknown {
  const normalized = relPath.startsWith('./') ? relPath : `./${relPath}`;
  const mod = fixtureModules[normalized];
  if (!mod) {
    return undefined;
  }
  return extractModuleData(mod);
}

function newUuid(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export class MockDataSource implements DataSource {
  private minDelay: number;
  private maxDelay: number;
  private disableDelay: boolean;

  // In-memory campaign state
  private approvedCampaigns = new Map<string, CampaignDraft>();
  private campaignStatuses = new Map<string, CampaignStatus>();

  // In-memory P0 chat state
  private knownConversationIds = new Set<string>();
  private conversations = new Map<string, MockConversationRecord>();

  constructor(options: MockDataSourceOptions = {}) {
    this.minDelay = options.minDelay ?? 300;
    this.maxDelay = options.maxDelay ?? 800;
    this.disableDelay = options.disableDelay ?? false;
  }

  private async delay(min = this.minDelay, max = this.maxDelay, signal?: AbortSignal): Promise<void> {
    if (this.disableDelay) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      return;
    }

    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const duration = min === max ? min : Math.floor(min + Math.random() * (max - min));
    if (duration <= 0) return;

    await new Promise<void>((resolve, reject) => {
      const timer = setTimeout(() => {
        cleanup();
        resolve();
      }, duration);

      const onAbort = () => {
        cleanup();
        reject(new DOMException('Aborted', 'AbortError'));
      };

      const cleanup = () => {
        clearTimeout(timer);
        signal?.removeEventListener('abort', onAbort);
      };

      signal?.addEventListener('abort', onAbort, { once: true });
    });
  }

  async getStores(): Promise<StoreSummary[]> {
    await this.delay();
    const raw = getRawFixture('./fixtures/stores.json');
    if (!raw) {
      throw new Error('Fixtures for stores.json not found');
    }
    return z.array(StoreSummarySchema).parse(raw);
  }

  async getTool<T extends ToolName>(
    storeId: string,
    tool: T,
    args?: ToolArgs<T>
  ): Promise<ToolOutput<T>> {
    await this.delay();

    let rawData: unknown;

    // Special case for simulate_promo with custom discountPct
    if (tool === 'simulate_promo' && args && typeof args === 'object' && 'discountPct' in args) {
      const discount = (args as { discountPct?: number }).discountPct;
      if (discount) {
        const specificFixture = getRawFixture(`./fixtures/${storeId}/simulate_promo_${discount}.json`);
        if (specificFixture) {
          rawData = specificFixture;
        }
      }
    }

    // Default fixture path
    if (!rawData) {
      rawData = getRawFixture(`./fixtures/${storeId}/${tool}.json`);
    }

    if (!rawData) {
      throw new Error(`Fixture not found for store "${storeId}" and tool "${tool}"`);
    }

    // Validate and parse schema
    const schema = toolSchemas[tool].output;
    const parsed = schema.parse(rawData) as ToolOutput<T>;

    // Merge in-memory status for draft_campaign
    if (tool === 'draft_campaign') {
      const draft = parsed as unknown as { id: string; status: CampaignStatus };
      const storedStatus = this.campaignStatuses.get(`${storeId}:${draft.id}`);
      if (storedStatus) {
        draft.status = storedStatus;
      }
    }

    return parsed;
  }

  async *streamChat(
    storeId: string,
    messages: ChatMessage[],
    signal?: AbortSignal
  ): AsyncIterable<ChatEvent> {
    void storeId;
    const rawScripts = getRawFixture('./fixtures/chat-scripts.json') as ChatScriptsFile | undefined;
    if (!rawScripts) {
      throw new Error('Fixtures for chat-scripts.json not found');
    }

    // Determine query from last user message
    const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user')?.content.toLowerCase() ?? '';

    // Find matched script
    const matched = rawScripts.scripts.find((s) =>
      s.keywords.some((kw) => lastUserMsg.includes(kw.toLowerCase()))
    );

    const script = matched ?? rawScripts.defaultScript;

    for (const rawEvent of script.events) {
      if (signal?.aborted) {
        return;
      }

      // Stream delay between events
      const stepDelay =
        rawEvent.type === 'tool_result' ? 400 : rawEvent.type === 'text_delta' ? 120 : 250;

      try {
        await this.delay(Math.round(stepDelay * 0.8), Math.round(stepDelay * 1.2), signal);
      } catch {
        if (signal?.aborted) return;
        throw new DOMException('Aborted', 'AbortError');
      }

      if (signal?.aborted) {
        return;
      }

      const validatedEvent = ChatEventSchema.parse(rawEvent);
      yield validatedEvent;

      if (validatedEvent.type === 'done') {
        return;
      }
    }
  }

  async approveCampaign(
    storeId: string,
    draft: CampaignDraft
  ): Promise<CampaignStatus> {
    await this.delay();
    const validatedDraft = CampaignDraftSchema.parse(draft);

    // Store in memory
    const updatedDraft: CampaignDraft = {
      ...validatedDraft,
      status: 'approved',
    };
    this.approvedCampaigns.set(`${storeId}:${draft.id}`, updatedDraft);
    this.campaignStatuses.set(`${storeId}:${draft.id}`, 'approved');

    return 'approved';
  }

  // Helper for tests or components to inspect state
  getStoredCampaign(storeId: string, campaignId: string): CampaignDraft | undefined {
    return this.approvedCampaigns.get(`${storeId}:${campaignId}`);
  }

  // ---- Moni P0 merchant API ----

  async createSession(): Promise<SessionResponse> {
    await this.delay();
    const raw = getRawFixture('./fixtures/merchant-api/session.json');
    if (!raw) {
      throw new MerchantApiError('NOT_FOUND', 'Không tìm thấy fixture session', 404, false, null);
    }
    return SessionResponseSchema.parse(raw);
  }

  async getOverview(signal?: AbortSignal): Promise<OverviewResponse> {
    await this.delay(this.minDelay, this.maxDelay, signal);
    const raw = getRawFixture('./fixtures/merchant-api/overview.json');
    if (!raw) {
      throw new MerchantApiError('NOT_FOUND', 'Không tìm thấy fixture overview', 404, false, null);
    }
    return OverviewResponseSchema.parse(raw);
  }

  async getLedger(query: LedgerQuery, signal?: AbortSignal): Promise<LedgerResponse> {
    const validated = LedgerQuerySchema.parse(query);
    await this.delay(this.minDelay, this.maxDelay, signal);

    const raw = getRawFixture(`./fixtures/merchant-api/ledger-${validated.period}.json`);
    if (!raw) {
      throw new MerchantApiError(
        'NOT_FOUND',
        `Không tìm thấy fixture ledger-${validated.period}`,
        404,
        false,
        null
      );
    }

    const ledger = LedgerResponseSchema.parse(raw);
    if (
      ledger.data &&
      validated.selectedDate &&
      validated.selectedDate !== ledger.data.snapshot.referenceLocalDate
    ) {
      const rawInsight = getRawFixture(
        `./fixtures/merchant-api/ledger-insight-${validated.selectedDate}.json`
      );
      if (rawInsight) {
        const parsedInsight = LedgerInsightResponseSchema.parse(rawInsight);
        if (parsedInsight.data) {
          return LedgerResponseSchema.parse({
            ...ledger,
            data: {
              ...ledger.data,
              selectedDate: validated.selectedDate,
              sameWeekday: parsedInsight.data.sameWeekday,
              insight: parsedInsight.data.insight,
            },
          });
        }
      }
    }

    return ledger;
  }

  async getLedgerInsight(
    query: LedgerInsightQuery | string,
    signal?: AbortSignal
  ): Promise<LedgerInsightResponse> {
    const q = normalizeLedgerInsightQuery(query);
    await this.delay(this.minDelay, this.maxDelay, signal);

    // v2 fixtures: ledger-insight-{recent_day-<date> | week-<monday> | month-<YYYY-MM>}.json;
    // same_weekday keeps the legacy name ledger-insight-<date>.json.
    if (q.kind !== 'same_weekday') {
      const key =
        q.kind === 'week' ? `week-${q.startDate}` : q.kind === 'month' ? `month-${q.month}` : `recent_day-${q.targetDate}`;
      const rawV2 = getRawFixture(`./fixtures/merchant-api/ledger-insight-${key}.json`);
      if (rawV2) return LedgerInsightResponseSchema.parse(rawV2);
      return this.insufficientInsight();
    }

    const validDate = LocalDateSchema.parse(q.targetDate);
    const raw = getRawFixture(`./fixtures/merchant-api/ledger-insight-${validDate}.json`);
    if (raw) {
      return LedgerInsightResponseSchema.parse(raw);
    }

    const rawToday = getRawFixture('./fixtures/merchant-api/ledger-today.json');
    if (rawToday) {
      const todayLedger = LedgerResponseSchema.parse(rawToday);
      if (todayLedger.data && todayLedger.data.selectedDate === validDate) {
        return LedgerInsightResponseSchema.parse({
          status: 'success',
          dataAsOf: todayLedger.dataAsOf,
          artifactVersion: todayLedger.artifactVersion,
          coverage: todayLedger.coverage,
          limitations: todayLedger.limitations,
          errorCode: null,
          requestId: newUuid(),
          data: {
            kind: 'same_weekday',
            label: todayLedger.data.label,
            totals: todayLedger.data.totals,
            targetDate: validDate,
            window: todayLedger.data.window,
            sameWeekday: todayLedger.data.sameWeekday,
            insight: todayLedger.data.insight,
          },
        });
      }
    }

    return this.insufficientInsight();
  }

  private insufficientInsight(): LedgerInsightResponse {
    return LedgerInsightResponseSchema.parse({
      status: 'insufficient_data',
      dataAsOf: '2026-11-30T17:00:00Z',
      artifactVersion: 'snap-2026-11-30-v1',
      coverage: {},
      limitations: ['Chưa có dữ liệu chi tiết cho ngày này trong bản mô phỏng.'],
      errorCode: null,
      requestId: newUuid(),
      data: null,
    });
  }

  async createConversation(
    entryContext?: EntryContext
  ): Promise<{ conversationId: string; requestId: string }> {
    if (entryContext !== undefined) {
      EntryContextSchema.parse(entryContext);
    }
    await this.delay();
    const conversationId = newUuid();
    this.knownConversationIds.add(conversationId);
    return {
      conversationId,
      requestId: newUuid(),
    };
  }

  async listConversations(cursor?: string | null): Promise<ConversationListResponse> {
    void cursor;
    await this.delay();
    const items = Array.from(this.conversations.values())
      .filter((conv) => conv.messages.length > 0)
      .sort((a, b) => b.lastMessageAt.localeCompare(a.lastMessageAt))
      .map((conv) => ({
        conversationId: conv.conversationId,
        title: conv.title,
        lastMessageAt: conv.lastMessageAt,
        messageCount: conv.messages.length,
      }));

    return ConversationListResponseSchema.parse({
      items,
      nextCursor: null,
      requestId: newUuid(),
    });
  }

  async getMessages(
    conversationId: string,
    cursor?: string | null
  ): Promise<MessageHistoryResponse> {
    void cursor;
    await this.delay();

    const record = this.conversations.get(conversationId);
    if (!record && !this.knownConversationIds.has(conversationId)) {
      throw new MerchantApiError(
        'NOT_FOUND',
        'Không tìm thấy cuộc trò chuyện',
        404,
        false,
        newUuid()
      );
    }

    return MessageHistoryResponseSchema.parse({
      conversationId,
      messages: record?.messages ?? [],
      nextCursor: null,
      requestId: newUuid(),
    });
  }

  private findExistingTurn(conversationId: string, clientRequestId: string): ChatTurn | null {
    const existing = this.conversations.get(conversationId);
    if (!existing) return null;
    const existingUserIndex = existing.messages.findIndex(
      (m) => m.role === 'user' && m.clientRequestId === clientRequestId
    );
    if (existingUserIndex >= 0) {
      const nextAssistant = existing.messages[existingUserIndex + 1];
      if (nextAssistant?.role === 'assistant' && nextAssistant.turn) {
        return nextAssistant.turn;
      }
    }
    return null;
  }

  private buildTemplateTurn(conversationId: string, text: string): ChatTurn {
    const rawTurns = getRawFixture('./fixtures/merchant-api/chat-turns.json') as
      | MockChatTurnsFile
      | undefined;
    if (!rawTurns) {
      throw new MerchantApiError('NOT_FOUND', 'Không tìm thấy fixture chat-turns', 404, false, null);
    }

    const lower = text.toLowerCase();
    const matched = rawTurns.turns.find((entry) =>
      entry.match.some((kw) => lower.includes(kw.toLowerCase()))
    );
    const templateTurn = matched ? matched.turn : rawTurns.fallback;

    return ChatTurnSchema.parse({
      ...templateTurn,
      conversationId,
      userMessageId: newUuid(),
      assistantMessageId: newUuid(),
      requestId: newUuid(),
    });
  }

  private persistMockTurn(
    conversationId: string,
    text: string,
    clientRequestId: string,
    turn: ChatTurn
  ): void {
    const existing = this.conversations.get(conversationId);
    const record: MockConversationRecord = existing ?? {
      conversationId,
      title: text.slice(0, 60),
      lastMessageAt: new Date().toISOString(),
      messages: [],
    };
    this.knownConversationIds.add(conversationId);

    const baseSeq = record.messages.length + 1;
    const userTs = new Date().toISOString();
    const assistantTs = new Date(Date.now() + 1).toISOString();

    const userMsg = ChatMessageDTOSchema.parse({
      messageId: turn.userMessageId ?? newUuid(),
      role: 'user',
      sequenceNo: baseSeq,
      createdAt: userTs,
      text,
      clientRequestId,
      turn: null,
    });
    const assistantMsg = ChatMessageDTOSchema.parse({
      messageId: turn.assistantMessageId ?? newUuid(),
      role: 'assistant',
      sequenceNo: baseSeq + 1,
      createdAt: assistantTs,
      text: turn.answerText,
      clientRequestId: null,
      turn,
    });

    record.messages.push(userMsg, assistantMsg);
    record.lastMessageAt = assistantTs;
    this.conversations.set(conversationId, record);
  }

  private buildMockSteps(turn: ChatTurn): ChatStep[] {
    const card = turn.uiCards[0];
    switch (card?.kind) {
      case 'kpi':
        return [
          {
            stepId: 'mock-step-1',
            toolName: 'get_kpis',
            label: 'Xem tiền khách trả qua MoMo · 30/11',
            detail: '8.793.000 đ · 66 lượt trả',
            status: 'done',
            durationMs: 380,
          },
          {
            stepId: 'mock-step-2',
            toolName: 'detect_anomaly',
            label: 'Kiểm tra ngày 30/11 có gì bất thường',
            detail: 'Cao hơn 8,1% so với trung vị',
            status: 'done',
            durationMs: 420,
          },
        ];
      case 'kpi_series':
        return [
          {
            stepId: 'mock-step-1',
            toolName: 'get_kpis',
            label: 'Xem tiền khách trả qua MoMo theo khung giờ',
            detail: 'Cao nhất 09h–12h · 78,3 tr',
            status: 'done',
            durationMs: 410,
          },
        ];
      case 'promo_scenario':
        return [
          {
            stepId: 'mock-step-1',
            toolName: 'get_kpis',
            label: 'Xem tiền khách trả khung 18h–21h',
            detail: '12,4 lượt/ngày',
            status: 'done',
            durationMs: 360,
          },
          {
            stepId: 'mock-step-2',
            toolName: 'simulate_promo',
            label: 'Tính thử khuyến mãi giảm 10%',
            detail: 'Chưa đủ biên lợi nhuận',
            status: 'done',
            durationMs: 440,
          },
        ];
      case 'heatmap':
        return [
          {
            stepId: 'mock-step-1',
            toolName: 'get_kpis',
            label: 'Xem tiền khách trả theo thứ và giờ',
            detail: 'Cao nhất Thứ Bảy 15h–18h',
            status: 'done',
            durationMs: 420,
          },
        ];
      case 'at_risk_summary':
        return [
          {
            stepId: 'mock-step-1',
            toolName: 'customers_at_risk',
            label: 'Tìm khách lâu chưa quay lại',
            detail: '48 khách cần quan tâm',
            status: 'done',
            durationMs: 450,
          },
        ];
      case 'same_weekday':
        return [
          {
            stepId: 'mock-step-1',
            toolName: 'detect_anomaly',
            label: 'So sánh doanh thu cùng thứ các tuần trước',
            detail: 'Đã đối chiếu 8 tuần gần nhất',
            status: 'done',
            durationMs: 400,
          },
        ];
      default:
        return [
          {
            stepId: 'mock-step-1',
            toolName: 'get_kpis',
            label: 'Xem số liệu cửa hàng gần đây',
            detail: null,
            status: 'done',
            durationMs: 350,
          },
        ];
    }
  }

  async sendTurn(
    conversationId: string,
    body: SendTurnBody,
    signal?: AbortSignal
  ): Promise<ChatTurn> {
    const validatedBody = SendTurnBodySchema.parse(body);
    await this.delay(this.minDelay, this.maxDelay, signal);

    const existing = this.findExistingTurn(conversationId, validatedBody.clientRequestId);
    if (existing) return existing;

    const parsedTurn = this.buildTemplateTurn(conversationId, validatedBody.text);
    this.persistMockTurn(
      conversationId,
      validatedBody.text,
      validatedBody.clientRequestId,
      parsedTurn
    );
    return parsedTurn;
  }

  async sendTurnStream(
    conversationId: string,
    body: SendTurnBody,
    onEvent: (event: ChatStreamEvent) => void,
    signal?: AbortSignal
  ): Promise<ChatTurn> {
    const validatedBody = SendTurnBodySchema.parse(body);
    if (signal?.aborted) {
      throw new DOMException('Aborted', 'AbortError');
    }

    const existing = this.findExistingTurn(conversationId, validatedBody.clientRequestId);
    if (existing) {
      onEvent({ type: 'final', turn: existing });
      return existing;
    }

    const baseTurn = this.buildTemplateTurn(conversationId, validatedBody.text);
    const plannedSteps = this.buildMockSteps(baseTurn);
    const stepGap = Math.min(400, this.maxDelay);
    const checkGap = Math.min(350, this.maxDelay);
    const chunkGap = Math.min(30, this.minDelay);

    onEvent({ type: 'turn_started', requestId: baseTurn.requestId });

    for (const step of plannedSteps) {
      onEvent({
        type: 'step',
        step: {
          ...step,
          status: 'running',
          detail: null,
          durationMs: null,
        },
      });
      await this.delay(stepGap, stepGap, signal);
      onEvent({
        type: 'step',
        step,
      });
    }

    onEvent({ type: 'checking' });
    await this.delay(checkGap, checkGap, signal);

    const chunks =
      baseTurn.answerText.match(/^\s+|\S+\s*/g) ??
      (baseTurn.answerText ? [baseTurn.answerText] : []);
    for (const chunk of chunks) {
      if (signal?.aborted) {
        throw new DOMException('Aborted', 'AbortError');
      }
      onEvent({ type: 'answer_delta', text: chunk });
      await this.delay(chunkGap, chunkGap, signal);
    }

    const finalTurn = ChatTurnSchema.parse({
      ...baseTurn,
      steps: plannedSteps,
    });
    this.persistMockTurn(
      conversationId,
      validatedBody.text,
      validatedBody.clientRequestId,
      finalTurn
    );
    onEvent({ type: 'final', turn: finalTurn });
    return finalTurn;
  }
}
