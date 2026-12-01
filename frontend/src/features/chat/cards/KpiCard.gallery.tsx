import type { ReactNode } from 'react';
import { ChatTurnSchema } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { KpiCard, type KpiUiCard } from './KpiCard';

const firstTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[0].turn);
const kpiCardFixture = firstTurn.uiCards[0] as KpiUiCard;

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-2">
      <h4 className="text-caption font-semibold text-text-muted uppercase tracking-wide px-1">
        {title}
      </h4>
      {children}
    </section>
  );
}

export function KpiCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <Block title="KPI từ fixture chat-turns.json (30/11)">
        <KpiCard card={kpiCardFixture} />
      </Block>

      <Block title="KPI theo khung giờ (hourScope + so sánh âm)">
        <KpiCard
          card={{
            ...kpiCardFixture,
            title: 'Khung giờ 18h–21h',
            hourScope: { hourStart: 18, hourEndExclusive: 21 },
            totals: { paymentValue: 640000, transactionCount: 6, averagePaymentValue: null },
            comparison: {
              label: 'so với Thứ Hai trước',
              paymentValueGrowthRate: -0.142,
              transactionCountGrowthRate: null,
            },
          }}
        />
      </Block>

      <Block title="Đang tải / Trống / Lỗi">
        <div className="flex flex-col gap-3">
          <KpiCard loading />
          <KpiCard card={null} />
          <KpiCard error="Không thể tải dữ liệu KPI." onRetry={() => undefined} />
        </div>
      </Block>
    </div>
  );
}

export default KpiCardGallery;
