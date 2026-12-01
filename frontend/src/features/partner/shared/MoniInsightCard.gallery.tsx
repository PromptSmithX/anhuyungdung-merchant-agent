import { useState } from 'react';
import type { Insight } from '@/contracts';
import overviewFixture from '@/data/mock/fixtures/merchant-api/overview.json';
import insightNov16Fixture from '@/data/mock/fixtures/merchant-api/ledger-insight-2026-11-16.json';
import { MoniInsightCard } from './MoniInsightCard';

const overviewInsight = overviewFixture.data.insight as Insight;
const constructiveInsight = insightNov16Fixture.data.insight as Insight;
const limitedInsight: Insight = {
  insightKey: 'gallery:limited:2026-11-30',
  tone: 'limited',
  segments: [
    {
      text: 'Chưa đủ ngày đối chiếu cùng thứ trước đó để đánh giá xu hướng. Bạn vẫn có thể hỏi Moni xem khung giờ nổi bật của ngày này.',
      bold: false,
    },
  ],
  ctaLabel: 'Hỏi Moni chi tiết',
  suggestedQuestion: 'Ngày 30/11 khung giờ nào bán tốt nhất?',
  entryContext: {
    source: 'overview',
    targetDate: '2026-11-30',
    artifactVersion: 'snap-2026-11-30-v1',
  },
};

export function MoniInsightCardGallery() {
  const [clicked, setClicked] = useState<string>('Chưa chọn CTA');

  return (
    <div className="w-full max-w-mobile mx-auto p-4 flex flex-col gap-5 bg-bg">
      <div className="p-3 bg-surface rounded-xl border border-border text-caption">
        <span className="font-bold text-text">CTA gần nhất: </span>
        <span className="text-brand font-medium">{clicked}</span>
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          1. Overview (Positive fixture)
        </h4>
        <MoniInsightCard
          insight={overviewInsight}
          variant="overview"
          onCta={(ins) => setClicked(`${ins.ctaLabel} -> ${ins.suggestedQuestion}`)}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          2. Inline (Constructive fixture 16/11)
        </h4>
        <MoniInsightCard
          insight={constructiveInsight}
          variant="inline"
          onCta={(ins) => setClicked(`${ins.ctaLabel} -> ${ins.suggestedQuestion}`)}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          3. Limited tone
        </h4>
        <MoniInsightCard
          insight={limitedInsight}
          variant="inline"
          onCta={(ins) => setClicked(`${ins.ctaLabel} -> ${ins.suggestedQuestion}`)}
        />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          4. Loading skeleton
        </h4>
        <MoniInsightCard insight={null} loading onCta={() => {}} />
      </div>

      <div>
        <h4 className="text-caption font-bold text-text-muted uppercase mb-2">
          5. Error state
        </h4>
        <MoniInsightCard
          insight={null}
          error="Không tải được nhận xét lúc này. Vui lòng thử lại sau."
          onCta={() => {}}
        />
      </div>
    </div>
  );
}

export default MoniInsightCardGallery;
