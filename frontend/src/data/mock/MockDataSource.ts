import { MerchantApiError } from '../DataSource';
import type {
  SessionResponse,
  OverviewResponse,
  LedgerResponse,
  LedgerInsightResponse,
  ConversationListResponse,
  MessageHistoryResponse,
  ChatTurn,
} from '@/contracts';
import { z } from 'zod';
import type { DataSource } from '../DataSource';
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

export class MockDataSource implements DataSource {
  private minDelay: number;
  private maxDelay: number;
  private disableDelay: boolean;

  // In-memory campaign state
  private approvedCampaigns = new Map<string, CampaignDraft>();
  private campaignStatuses = new Map<string, CampaignStatus>();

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

  // ---- Moni P0 merchant API — stubs; implemented in task F1 (int-fe-data-overview) ----
  private notImplemented(): never {
    throw new MerchantApiError('NOT_IMPLEMENTED', 'Chưa hỗ trợ', null, false, null);
  }
  createSession(): Promise<SessionResponse> { return this.notImplemented(); }
  getOverview(): Promise<OverviewResponse> { return this.notImplemented(); }
  getLedger(): Promise<LedgerResponse> { return this.notImplemented(); }
  getLedgerInsight(): Promise<LedgerInsightResponse> { return this.notImplemented(); }
  createConversation(): Promise<{ conversationId: string; requestId: string }> { return this.notImplemented(); }
  listConversations(): Promise<ConversationListResponse> { return this.notImplemented(); }
  getMessages(): Promise<MessageHistoryResponse> { return this.notImplemented(); }
  sendTurn(): Promise<ChatTurn> { return this.notImplemented(); }
}
