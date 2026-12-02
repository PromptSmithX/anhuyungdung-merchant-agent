import type { TopicFollowUpSuggestion } from './constants';
import type { MoniChatItem } from './hooks/useMoniChat';

const normalizeQuestion = (text: string): string =>
  text.trim().toLowerCase().replace(/\s+/g, ' ');

export function pickFollowUpSuggestions(
  items: readonly MoniChatItem[],
  fallback: readonly TopicFollowUpSuggestion[]
): readonly TopicFollowUpSuggestion[] {
  const latestAssistant = [...items].reverse().find((item) => item.kind === 'assistant');
  const questions = latestAssistant?.turn.suggestedQuestions ?? [];
  const suggestions = questions.length > 0 ? questions.map((text) => ({ text })) : fallback;
  const asked = new Set(
    items.filter((item) => item.kind === 'user').map((item) => normalizeQuestion(item.text))
  );
  return suggestions.filter((suggestion) => !asked.has(normalizeQuestion(suggestion.text)));
}
