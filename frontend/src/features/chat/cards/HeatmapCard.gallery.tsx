import type { ReactNode } from 'react';
import { ChatTurnSchema } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { HeatmapCard, type HeatmapUiCard } from './HeatmapCard';

const heatmapTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[3].turn);
const fixtureHeatmapCard = heatmapTurn.uiCards[0] as HeatmapUiCard;

const withSpecialStatesCard: HeatmapUiCard = {
  ...fixtureHeatmapCard,
  evidenceId: 'gallery-heatmap-states',
  title: 'Biểu đồ Thứ × Giờ (có ô 0 GD & thiếu dữ liệu)',
  data: {
    ...fixtureHeatmapCard.data,
    cells: fixtureHeatmapCard.data.cells.map((cell) => {
      if (cell.isoWeekday === 2 && cell.hourStart === 12) {
        return {
          ...cell,
          state: 'zero',
          paymentValue: 0,
          transactionCount: 0,
          avgPaymentValuePerObservedDay: 0,
          avgTransactionCountPerObservedDay: 0,
          intensity: 0,
        };
      }
      if (cell.isoWeekday === 4 && cell.hourStart === 12) {
        return {
          ...cell,
          state: 'no_coverage',
          paymentValue: 0,
          transactionCount: 0,
          observedDays: 0,
          avgPaymentValuePerObservedDay: null,
          avgTransactionCountPerObservedDay: null,
          intensity: null,
        };
      }
      return cell;
    }),
  },
};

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

export function HeatmapCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <Block title="HeatmapCard từ fixture chat-turns.json">
        <HeatmapCard card={fixtureHeatmapCard} />
      </Block>

      <Block title="Trạng thái 0 GD & Thiếu dữ liệu">
        <HeatmapCard card={withSpecialStatesCard} />
      </Block>

      <Block title="Đang tải / Trống / Lỗi">
        <div className="flex flex-col gap-3">
          <HeatmapCard loading />
          <HeatmapCard card={null} />
          <HeatmapCard error="Không thể tải dữ liệu heatmap." onRetry={() => undefined} />
        </div>
      </Block>
    </div>
  );
}

export default HeatmapCardGallery;
