import { useSearchParams, useNavigate } from 'react-router-dom';
import { MobileFrame } from '@/patterns/MobileFrame';
import { AppHeader } from '@/patterns/AppHeader';
import { SimulatedDataBadge } from '@/patterns/SimulatedDataBadge';
import {
  useChatStream,
  MessageList,
  Composer,
  SuggestionChips,
  ChatWelcome,
} from '@/features/chat';
import { MiniappTabBar } from './MiniappTabBar';

export interface ChatScreenProps {
  storeId?: string;
  storeName?: string;
  showTabBar?: boolean;
}

export function ChatScreen({
  storeId = 'tiem-banh-an-nhien',
  storeName = 'Tiệm Bánh An Nhiên',
  showTabBar = true,
}: ChatScreenProps) {
  const [searchParams] = useSearchParams();
  const q = searchParams.get('q') || undefined;
  const navigate = useNavigate();
  const { items, isStreaming, send, stop, retry } = useChatStream(storeId, q);

  const hasMessages = items.length > 0;

  return (
    <MobileFrame contentClassName="p-0 overflow-hidden flex flex-col bg-bg">
      {/* 1. Header chuẩn MoMo (sub variant) */}
      <AppHeader
        variant="sub"
        title="Trợ lý AI"
        subtitle={storeName}
        onBack={() => navigate(-1)}
        onHome={() => navigate('/')}
      />

      {/* 2. Dải định danh Dữ liệu mô phỏng */}
      <div className="px-4 py-1.5 flex items-center justify-between bg-bg-brand-tint/70 border-b border-border/40 shrink-0">
        <span className="text-caption text-text-muted truncate">
          Trợ lý đồng hành tiểu thương
        </span>
        <SimulatedDataBadge label="Dữ liệu mô phỏng" />
      </div>

      {/* 3. Nội dung tin nhắn hoặc màn chào */}
      <div className="flex-1 overflow-y-auto flex flex-col min-h-0 bg-bg scroll-smooth">
        {!hasMessages ? (
          <div className="flex-1 flex flex-col justify-center py-4">
            <ChatWelcome storeName={storeName} onSelect={send} disabled={isStreaming} />
          </div>
        ) : (
          <div className="flex-1 flex flex-col justify-start">
            <MessageList items={items} onRetry={retry} />
          </div>
        )}
      </div>

      {/* 4. Chips gợi ý khi đang trong luồng hội thoại */}
      {hasMessages && (
        <div className="bg-surface/80 border-t border-border/50 py-1 shrink-0 backdrop-blur-xs">
          <SuggestionChips onSelect={send} disabled={isStreaming} />
        </div>
      )}

      {/* 5. Khung nhập tin nhắn sticky đáy */}
      <Composer onSend={send} onStop={stop} streaming={isStreaming} />

      {/* 6. Miniapp TabBar 3 mục ở chân màn hình */}
      {showTabBar && <MiniappTabBar activePath="/chat" />}
    </MobileFrame>
  );
}

export default ChatScreen;
