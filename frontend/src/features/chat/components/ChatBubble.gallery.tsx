import type { ReactNode } from 'react';
import { ChatBubble } from './ChatBubble';
import { Button } from '@/ui/Button';

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide px-1">
        {title}
      </h4>
      <div className="bg-bg rounded-lg p-3 border border-border/50">{children}</div>
    </section>
  );
}

export function ChatBubbleGallery() {
  return (
    <div className="flex flex-col gap-5 p-4 bg-bg max-w-md mx-auto">
      <Block title="Tin nhắn người dùng (ngắn & dài)">
        <div className="flex flex-col gap-3">
          <ChatBubble role="user">Khách nào sắp rời bỏ?</ChatBubble>
          <ChatBubble role="user">
            Mình muốn xem dự báo doanh thu tuần tới và phân tích xem có nên chạy khuyến mãi 15% cho
            nhóm khách quen không?
          </ChatBubble>
        </div>
      </Block>

      <Block title="Tin nhắn trợ lý (bình thường)">
        <ChatBubble role="agent">
          Chào bạn! Dưới đây là phân tích dữ liệu 30 ngày qua của tiệm bánh. Mình nhận thấy có 12
          khách quen đã hơn 30 ngày chưa quay lại.
        </ChatBubble>
      </Block>

      <Block title="Tin nhắn trợ lý (đang stream gõ chữ)">
        <ChatBubble role="agent" streaming>
          Đang tính toán tỷ lệ giữ chân khách hàng và điểm hoà vốn…
        </ChatBubble>
      </Block>

      <Block title="Tin nhắn lỗi có nút thử lại">
        <ChatBubble role="agent">
          <span className="text-danger font-medium">
            Không thể tải dữ liệu từ máy chủ. Vui lòng thử lại.
          </span>
          <div className="mt-2">
            <Button variant="secondary" size="sm">
              Thử lại
            </Button>
          </div>
        </ChatBubble>
      </Block>
    </div>
  );
}

export default ChatBubbleGallery;
