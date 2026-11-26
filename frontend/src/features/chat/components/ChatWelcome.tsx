import { AgentAvatar } from './AgentAvatar';

export function ChatWelcome({ storeName }: { storeName?: string }) {
  return (
    <div className="flex flex-col items-center text-center px-8 pt-10 pb-4 gap-3">
      <AgentAvatar size="lg" />
      <h2 className="text-heading font-bold text-text">Xin chào, mình là Trợ lý AI</h2>
      <p className="text-body text-text-muted leading-relaxed">
        {storeName ? `Mình đồng hành cùng ${storeName}. ` : ''}
        Hỏi mình về doanh thu, khách hàng sắp rời bỏ, dự báo tuần sau hay có nên chạy khuyến mãi không. Mình sẽ tra dữ liệu và trả lời bằng thẻ trực quan.
      </p>
    </div>
  );
}
