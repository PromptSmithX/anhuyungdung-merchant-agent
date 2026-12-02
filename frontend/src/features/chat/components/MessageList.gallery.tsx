import { History, X } from 'lucide-react';
import { ChatTurnSchema } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { Chip } from '@/ui/Chip';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import { getTopicConfig } from '../constants';
import type { MoniChatItem } from '../hooks/useMoniChat';
import { pickGreetingSuggestions } from '../pickFollowUpSuggestions';
import { ChatWelcome } from './ChatWelcome';
import { Composer } from './Composer';
import { MessageList } from './MessageList';

const simulationConfig = getTopicConfig('simulation');
const simulationGreetingSuggestions = pickGreetingSuggestions(simulationConfig);

const QUESTIONS = [
  'Hôm nay (30/11) cửa hàng bán thế nào?',
  'Cửa hàng đang mạnh và chậm vào khung giờ nào?',
  'Thế mình nên làm gì để cải thiện khung giờ 18h–21h?',
];

const fixtureItems: MoniChatItem[] = chatTurnsFixture.turns.flatMap((entry, idx) => {
  const turn = ChatTurnSchema.parse(entry.turn);
  return [
    {
      kind: 'user',
      id: `fixture-u-${idx}`,
      text: QUESTIONS[idx] ?? entry.match[0],
      clientRequestId: `00000000-0000-4000-8000-00000000000${idx + 1}`,
      state: 'sent',
    },
    {
      kind: 'assistant',
      id: turn.assistantMessageId ?? `fixture-a-${idx}`,
      turn,
      isFresh: false,
    },
  ];
});

export function MessageListGallery() {
  return (
    <div className="flex flex-col gap-6 bg-bg">
      {/* 1. Chat sheet with 3 fixture turns */}
      <section
        data-testid="shot-chat-turns"
        className="w-full max-w-mobile mx-auto bg-border/60 flex flex-col"
      >
        <div className="flex-1 flex flex-col bg-gradient-to-b from-surface via-surface to-brand-soft rounded-t-xl shadow-sheet overflow-hidden">
          <div className="shrink-0 px-4 pt-2 pb-3 border-b border-border bg-surface flex flex-col gap-2">
            <div className="w-10 h-1 rounded-full bg-border mx-auto" />
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Lịch sử trò chuyện"
                className="w-8 h-8 rounded-full flex items-center justify-center text-text"
              >
                <History className="w-5 h-5" aria-hidden="true" />
              </button>
              <h2 className="text-title font-bold text-text text-center">Chat với Moni AI</h2>
              <button
                type="button"
                aria-label="Đóng"
                className="w-8 h-8 rounded-full flex items-center justify-center text-text"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex justify-center">
              <SimulatedDataBadge label="Dữ liệu mô phỏng · đến 30/11/2026" dotColor="brand" />
            </div>
          </div>

          <MessageList items={fixtureItems} />

          <Composer variant="moni" onSend={() => undefined} />
        </div>
      </section>

      {/* 2. Empty state with context chip */}
      <section
        data-testid="shot-chat-empty"
        className="w-full max-w-mobile h-mobile-screen mx-auto bg-border/60 flex flex-col pt-3"
      >
        <div className="flex-1 min-h-0 flex flex-col bg-gradient-to-b from-surface via-surface to-brand-soft rounded-t-xl shadow-sheet overflow-hidden">
          <div className="shrink-0 px-4 pt-2 pb-3 border-b border-border bg-surface flex flex-col gap-2">
            <div className="w-10 h-1 rounded-full bg-border mx-auto" />
            <div className="flex items-center justify-between">
              <button
                type="button"
                aria-label="Lịch sử trò chuyện"
                className="w-8 h-8 rounded-full flex items-center justify-center text-text"
              >
                <History className="w-5 h-5" aria-hidden="true" />
              </button>
              <h2 className="text-title font-bold text-text text-center">Chat với Moni AI</h2>
              <button
                type="button"
                aria-label="Đóng"
                className="w-8 h-8 rounded-full flex items-center justify-center text-text"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>
            <div className="flex justify-center">
              <SimulatedDataBadge label="Dữ liệu mô phỏng · đến 30/11/2026" dotColor="brand" />
            </div>
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col">
            <div className="my-auto py-2">
              <ChatWelcome
                variant="moni"
                message={simulationConfig.greeting}
                suggestions={simulationGreetingSuggestions}
                onSelect={() => undefined}
              />
            </div>
          </div>

          <div className="px-4 py-2 flex items-center bg-surface/80 border-t border-border/60">
            <Chip variant="brand" onDelete={() => undefined}>
              Từ: Sổ thu chi · 23/11
            </Chip>
          </div>

          <Composer
            variant="moni"
            value="Ngày 23/11 cửa hàng bán thế nào so với các Thứ Hai trước?"
            onSend={() => undefined}
          />
        </div>
      </section>
    </div>
  );
}

export default MessageListGallery;
