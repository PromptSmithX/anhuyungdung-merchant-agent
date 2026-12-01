import type { ReactNode } from 'react';
import { LedgerInsightResponseSchema } from '@/contracts';
import insightFixture from '@/data/mock/fixtures/merchant-api/ledger-insight-2026-11-23.json';
import { SameWeekdayCard, type SameWeekdayUiCard } from './SameWeekdayCard';

const parsedInsight = LedgerInsightResponseSchema.parse(insightFixture);
const sameWeekdayData = parsedInsight.data!.sameWeekday!;

const sampleCard: SameWeekdayUiCard = {
  kind: 'same_weekday',
  evidenceId: 'gallery-sw-1',
  title: 'So sánh các Thứ Hai gần đây (23/11)',
  data: sameWeekdayData,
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

export function SameWeekdayCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <Block title="SameWeekdayCard từ fixture 23/11">
        <SameWeekdayCard card={sampleCard} />
      </Block>

      <Block title="Biến động bất thường + ngày loại trừ">
        <SameWeekdayCard
          card={{
            ...sampleCard,
            title: 'So sánh bất thường (có ngày loại trừ)',
            data: {
              ...sameWeekdayData,
              relativeDifference: -0.324,
              isAnomaly: true,
              direction: 'down',
              excludedDates: [{ date: '2026-10-05', reason: 'thiếu dữ liệu giờ chiều' }],
            },
          }}
        />
      </Block>

      <Block title="Đang tải / Trống / Lỗi">
        <div className="flex flex-col gap-3">
          <SameWeekdayCard loading />
          <SameWeekdayCard card={null} />
          <SameWeekdayCard error="Không thể tải đối chiếu cùng thứ." onRetry={() => undefined} />
        </div>
      </Block>
    </div>
  );
}

export default SameWeekdayCardGallery;
