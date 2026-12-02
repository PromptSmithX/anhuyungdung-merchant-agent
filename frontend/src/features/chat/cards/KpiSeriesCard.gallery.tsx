import type { ReactNode } from 'react';
import { ChatTurnSchema } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { KpiSeriesCard, type KpiSeriesUiCard } from './KpiSeriesCard';
import { UiCardSlot } from './UiCardSlot';

const secondTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[1].turn);
const seriesCardFixture = secondTurn.uiCards[0] as KpiSeriesUiCard;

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

export function KpiSeriesCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <Block title="Chuỗi khung giờ từ fixture chat-turns.json">
        <KpiSeriesCard card={seriesCardFixture} />
      </Block>

      <Block title="Kèm khối Moni giải thích (UiCardSlot)">
        <UiCardSlot card={seriesCardFixture} />
      </Block>

      <Block title="15 khung giờ — tự cuộn đến đỉnh 16h">
        <KpiSeriesCard
          card={ChatTurnSchema.shape.uiCards.element.parse({
            ...seriesCardFixture,
            title: 'Tiền khách trả qua MoMo theo giờ (6h–21h)',
            groupBy: 'hour',
            bars: Array.from({ length: 15 }, (_, index) => {
              const hour = index + 6;
              return {
                key: String(hour).padStart(2, '0'),
                label: `${String(hour).padStart(2, '0')}:00–${String(hour + 1).padStart(2, '0')}:00`,
                value: hour === 16 ? 4200000 : 500000 + (index % 5) * 450000,
                highlight: hour === 16 ? 'top' : null,
              };
            }),
            truncated: false,
          }) as KpiSeriesUiCard}
        />
      </Block>

      <Block title="Chuỗi nhiều ngày có rút gọn (truncated)">
        <KpiSeriesCard
          card={{
            ...seriesCardFixture,
            title: 'Tiền khách trả qua MoMo theo ngày (12 ngày gần nhất)',
            groupBy: 'day',
            truncated: true,
            bars: [
              { key: '19', label: '19/11', value: 6400000, highlight: null },
              { key: '20', label: '20/11', value: 7100000, highlight: null },
              { key: '21', label: '21/11', value: 9800000, highlight: 'top' },
              { key: '22', label: '22/11', value: 8900000, highlight: null },
              { key: '23', label: '23/11', value: 8222000, highlight: null },
              { key: '24', label: '24/11', value: 7900000, highlight: null },
              { key: '25', label: '25/11', value: null, highlight: null },
              { key: '26', label: '26/11', value: 7600000, highlight: null },
              { key: '27', label: '27/11', value: 8100000, highlight: null },
              { key: '28', label: '28/11', value: 9200000, highlight: null },
              { key: '29', label: '29/11', value: 5119000, highlight: 'bottom' },
              { key: '30', label: '30/11', value: 8793000, highlight: null },
            ],
          }}
        />
      </Block>

      <Block title="Đang tải / Trống / Lỗi">
        <div className="flex flex-col gap-3">
          <KpiSeriesCard loading />
          <KpiSeriesCard card={null} />
          <KpiSeriesCard error="Không thể tải dữ liệu chuỗi." onRetry={() => undefined} />
        </div>
      </Block>
    </div>
  );
}

export default KpiSeriesCardGallery;
