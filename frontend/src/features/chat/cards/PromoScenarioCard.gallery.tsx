import type { ReactNode } from 'react';
import { ChatTurnSchema, type PromoResultDTO } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { PromoScenarioCard } from './PromoScenarioCard';

const thirdTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[2].turn);
const promoCard = thirdTurn.uiCards[0];
const promoResultFixture: PromoResultDTO =
  promoCard.kind === 'promo_scenario'
    ? promoCard.result
    : (thirdTurn.scenarioSnapshots[0] as PromoResultDTO);

const completeRetentionResult: PromoResultDTO = {
  ...promoResultFixture,
  scenario: {
    ...promoResultFixture.scenario,
    scenarioId: 'gallery-sc-2',
    mode: 'targeted_retention',
    params: {
      ...promoResultFixture.scenario.params,
      N: { value: 48, unit: 'customers', source: 'observed', rationale: 'Khách cần quan tâm' },
      b: { value: 0.25, unit: 'rate', source: 'assumed', rationale: 'Giả định tỉ lệ phản hồi' },
      r: { value: 0.3, unit: 'rate', source: 'assumed', rationale: 'Giả định tỉ lệ giữ chân nền' },
      m: { value: 0.45, unit: 'rate', source: 'merchant_provided', rationale: 'Tỷ lệ lãi trên giá bán cung cấp' },
      q1: { value: null, unit: 'count', source: 'derived', rationale: 'Không dùng cho giữ chân' },
    },
  },
  outputs: {
    k: 0.15,
    i: 12,
    delta: 0.12,
    deltaVnd: 285000,
    mMin: 0.32,
    kMin: 0.18,
    q1Min: 14.8,
  },
  feasibility: 'profitable',
  unresolvedParameters: [],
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

export function PromoScenarioCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <Block title="Happy Hour thiếu tỷ lệ lãi (từ fixture chat-turns.json)">
        <PromoScenarioCard result={promoResultFixture} />
      </Block>

      <Block title="Giữ chân khách có kết quả Có lãi">
        <PromoScenarioCard result={completeRetentionResult} />
      </Block>

      <Block title="Đang tải / Trống / Lỗi">
        <div className="flex flex-col gap-3">
          <PromoScenarioCard loading />
          <PromoScenarioCard result={null} />
          <PromoScenarioCard error="Không thể tải kịch bản." onRetry={() => undefined} />
        </div>
      </Block>
    </div>
  );
}

export default PromoScenarioCardGallery;
