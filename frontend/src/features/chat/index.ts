// features/chat/index.ts — public API
export const chatRenderers = {};
export { useChatStream } from './hooks/useChatStream';
export type { ChatItem, ChatStatus } from './hooks/useChatStream';
export { ChatBubble } from './components/ChatBubble';
export { ToolCallIndicator } from './components/ToolCallIndicator';
export { ToolResultSlot } from './components/ToolResultSlot';
export { FallbackToolCard } from './components/FallbackToolCard';
export { SuggestionChips, DEFAULT_SUGGESTIONS } from './components/SuggestionChips';
export { Composer } from './components/Composer';
export { MessageList } from './components/MessageList';
export { ChatWelcome } from './components/ChatWelcome';
export { AgentAvatar } from './components/AgentAvatar';
export { ToolRegistryContext, ToolRegistryProvider, useToolRegistry } from './toolRegistryContext';
export type { ToolRenderer, ToolRendererMap, ToolRendererProps } from './toolRegistryContext';
