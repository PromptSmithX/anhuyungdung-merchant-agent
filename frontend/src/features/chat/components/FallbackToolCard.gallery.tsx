import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { FallbackToolCard } from './FallbackToolCard';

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

export function FallbackToolCardGallery() {
  return (
    <MemoryRouter>
      <div className="flex flex-col gap-5 p-4 bg-bg max-w-md mx-auto">
        <Block title="Tool chưa có renderer (kèm link Xem chi tiết)">
          <FallbackToolCard
            name="customers_at_risk"
            data={{
              totalAtRisk: 12,
              summary: '12 khách VIP hơn 30 ngày chưa phát sinh đơn mới',
            }}
          />
        </Block>

        <Block title="Dữ liệu dạng Object tùy biến">
          <FallbackToolCard
            name="custom_loyalty_metrics"
            data={{
              pointsIssued: 45200,
              pointsRedeemed: 31000,
              activeMembers: 184,
              topTier: 'Kim Cương',
            }}
            detailRoute="/insights"
          />
        </Block>

        <Block title="Dữ liệu dạng Array">
          <FallbackToolCard
            name="recent_feedbacks"
            data={[
              { customer: 'Nguyễn Văn A', rating: 5, comment: 'Bánh sừng bò rất ngon' },
              { customer: 'Trần Thị B', rating: 4, comment: 'Giao hàng hơi chậm 10 phút' },
            ]}
          />
        </Block>

        <Block title="Dữ liệu rỗng">
          <FallbackToolCard name="empty_tool" data={null} />
        </Block>
      </div>
    </MemoryRouter>
  );
}

export default FallbackToolCardGallery;
