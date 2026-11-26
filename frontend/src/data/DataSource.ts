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
}
