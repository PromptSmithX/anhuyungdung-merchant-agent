import type { DataSource } from '../DataSource';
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

// TODO: khớp với backend khi chốt
export class ApiDataSource implements DataSource {
  private baseUrl: string;

  constructor(baseUrl = import.meta.env.VITE_API_BASE || '') {
    this.baseUrl = baseUrl;
  }

  async getStores(): Promise<StoreSummary[]> {
    // TODO: khớp với backend khi chốt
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
    // TODO: khớp với backend khi chốt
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
    // TODO: khớp với backend khi chốt
    throw new Error('Not implemented: API data source chat stream');
  }

  async approveCampaign(
    storeId: string,
    draft: CampaignDraft
  ): Promise<CampaignStatus> {
    // TODO: khớp với backend khi chốt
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
}
