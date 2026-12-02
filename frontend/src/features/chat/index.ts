// features/chat/index.ts — public API
export const chatRenderers = {};
export {
  CHAT_TOPICS,
  decodeEntryContext as decodeMoniEntryContext,
  resolveChatTopic,
} from '@/contracts';
export type { DataSource as MoniDataSource } from '@/data';
export type { ChatTopic, EntryContext as MoniEntryContext } from '@/contracts';
export { useChatStream } from './hooks/useChatStream';
export type { ChatItem, ChatStatus } from './hooks/useChatStream';
export { useMoniChat } from './hooks/useMoniChat';
export type {
  MoniChatItem,
  MoniUserItem,
  MoniAssistantItem,
  MoniErrorItem,
  MoniChatStatus,
  MoniLiveState,
  ConversationSummary,
  UseMoniChatOptions,
} from './hooks/useMoniChat';
export { useTopicChats } from './hooks/useTopicChats';
export type {
  TopicChatState,
  TopicChatsMap,
  UseTopicChatsOptions,
} from './hooks/useTopicChats';
export { useTypingReveal } from './hooks/useTypingReveal';
export { pickFollowUpSuggestions, pickGreetingSuggestions } from './pickFollowUpSuggestions';
export { ChatBubble } from './components/ChatBubble';
export type { ChatBubbleProps } from './components/ChatBubble';
export { ToolCallIndicator } from './components/ToolCallIndicator';
export type { ToolCallIndicatorProps } from './components/ToolCallIndicator';
export { ToolResultSlot } from './components/ToolResultSlot';
export type { ToolResultSlotProps } from './components/ToolResultSlot';
export { FallbackToolCard } from './components/FallbackToolCard';
export type { FallbackToolCardProps } from './components/FallbackToolCard';
export { SuggestionChips } from './components/SuggestionChips';
export type { SuggestionChipsProps } from './components/SuggestionChips';
export {
  DEFAULT_SUGGESTIONS,
  MONI_SUGGESTIONS,
  CONVERSATION_STORAGE_KEY,
  TOPIC_CONVERSATIONS_STORAGE_KEY,
  ENTRY_CONVERSATIONS_STORAGE_KEY,
  CHAT_MERCHANT_PLACEHOLDER,
  formatShortLocalDate,
  formatFullLocalDate,
  formatGoldenHourLabel,
  getTopicConfig,
  getEntryContextChipLabel,
  getEntryContextDefaultQuestion,
  getToolDetailRoute,
} from './constants';
export type { StaticIntroKind, TopicConfig, TopicFollowUpSuggestion } from './constants';
export { Composer } from './components/Composer';
export type { ComposerProps } from './components/Composer';
export { MessageList } from './components/MessageList';
export type { MessageListProps } from './components/MessageList';
export { ChatWelcome } from './components/ChatWelcome';
export type { ChatWelcomeProps } from './components/ChatWelcome';
export { HistoryPanel } from './components/HistoryPanel';
export type { HistoryPanelProps } from './components/HistoryPanel';
export { AgentAvatar } from './components/AgentAvatar';
export type { AgentAvatarProps } from './components/AgentAvatar';
export { AgentSteps } from './components/AgentSteps';
export type { AgentStepsProps } from './components/AgentSteps';
export { MarkdownText } from './components/MarkdownText';
export type { MarkdownTextProps } from './components/MarkdownText';
export { ToolRegistryProvider } from './components/ToolRegistryProvider';
export type { ToolRegistryProviderProps } from './components/ToolRegistryProvider';
export { ToolRegistryContext, useToolRegistry } from './toolRegistryContext';
export type { ToolRenderer, ToolRendererMap, ToolRendererProps } from './toolRegistryContext';
export { KpiCard } from './cards/KpiCard';
export type { KpiCardProps, KpiUiCard } from './cards/KpiCard';
export { KpiSeriesCard } from './cards/KpiSeriesCard';
export type { KpiSeriesCardProps, KpiSeriesUiCard } from './cards/KpiSeriesCard';
export { SameWeekdayCard } from './cards/SameWeekdayCard';
export type { SameWeekdayCardProps, SameWeekdayUiCard } from './cards/SameWeekdayCard';
export { AtRiskSummaryCard } from './cards/AtRiskSummaryCard';
export type { AtRiskSummaryCardProps, AtRiskSummaryUiCard } from './cards/AtRiskSummaryCard';
export { HeatmapCard } from './cards/HeatmapCard';
export type { HeatmapCardProps, HeatmapUiCard } from './cards/HeatmapCard';
export { PromoScenarioCard } from './cards/PromoScenarioCard';
export type { PromoScenarioCardProps } from './cards/PromoScenarioCard';
export { FinancePerksIntroCard } from './cards/FinancePerksIntroCard';
export type { FinancePerksIntroCardProps } from './cards/FinancePerksIntroCard';
export { HkdLinkGuideCard } from './cards/HkdLinkGuideCard';
export type { HkdLinkGuideCardProps } from './cards/HkdLinkGuideCard';
export { UiCardSlot } from './cards/UiCardSlot';
export type { UiCardSlotProps } from './cards/UiCardSlot';
export { dedupeUiCards } from './cards/dedupeUiCards';
