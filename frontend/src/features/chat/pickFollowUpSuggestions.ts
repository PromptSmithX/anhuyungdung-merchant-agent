import type { TopicConfig, TopicFollowUpSuggestion } from './constants';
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

/** Pick up to 3 deduplicated greeting suggestions: starterQuestion first, then topic suggestions. */
export function pickGreetingSuggestions(
  config: Pick<TopicConfig, 'starterQuestion' | 'suggestions'>,
  limit = 3
): string[] {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const raw of [config.starterQuestion, ...config.suggestions.map((s) => s.text)]) {
    const trimmed = raw.trim();
    const key = normalizeQuestion(trimmed);
    if (!trimmed || seen.has(key)) continue;
    seen.add(key);
    result.push(trimmed);
    if (result.length >= limit) break;
  }
  return result;
}
