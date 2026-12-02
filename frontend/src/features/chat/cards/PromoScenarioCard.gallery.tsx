import type { ReactNode } from 'react';
import { ChatTurnSchema, type PromoResultDTO, type PromoView, type UiCard } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import { PromoScenarioCard } from './PromoScenarioCard';

type PromoScenarioUiCard = Extract<UiCard, { kind: 'promo_scenario' }>;

function extractPromoCard(card: UiCard | undefined, label: string): PromoScenarioUiCard {
  if (!card || card.kind !== 'promo_scenario') {
    throw new Error(`Expected promo_scenario card in ${label}`);
  }
  return card;
}

const happyHourTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[2].turn);
const happyHourCard = extractPromoCard(happyHourTurn.uiCards[0], 'turns[2]');

const retentionTurn = ChatTurnSchema.parse(
  chatTurnsFixture.turns[chatTurnsFixture.turns.length - 1].turn
);
const retentionCard = extractPromoCard(retentionTurn.uiCards[0], 'last turn');

const happyHourView = happyHourCard.view!;
const retentionView = retentionCard.view!;

const negativeDeltaView: PromoView = {
  ...happyHourView,
  headline: 'Giảm 20% khung 14h–17h',
  deltaGrossProfitVnd: -12000,
  after: {
    label: 'Sau khuyến mại',
    amountVnd: 440000,
    sub: '11 lượt · giảm 20%',
  },
  planRows: [
    { label: 'Khung giờ thử nghiệm', value: '14h–17h' },
    { label: 'Thời gian thử nghiệm', value: '7 ngày' },
    { label: 'Mức ưu đãi', value: '20%' },
  ],
};

const legacyRetentionResult: PromoResultDTO = {
  ...happyHourCard.result,
  scenario: {
    ...happyHourCard.result.scenario,
    scenarioId: 'gallery-sc-legacy',
    mode: 'targeted_retention',
    params: {
      ...happyHourCard.result.scenario.params,
      N: { value: 48, unit: 'customers', source: 'observed', rationale: 'Khách cần quan tâm' },
      b: { value: 0.2, unit: 'rate', source: 'assumed', rationale: 'Moni tạm tính' },
      r: { value: 0.3, unit: 'rate', source: 'assumed', rationale: 'Moni tạm tính' },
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
      <Block title="Happy Hour (view từ fixture)">
        <PromoScenarioCard result={happyHourCard.result} view={happyHourView} title={happyHourCard.title} />
      </Block>

      <Block title="Giữ chân khách (view từ fixture)">
        <PromoScenarioCard result={retentionCard.result} view={retentionView} title={retentionCard.title} />
      </Block>

      <Block title="Biến thể lãi gộp âm (negative delta)">
        <PromoScenarioCard result={happyHourCard.result} view={negativeDeltaView} title={negativeDeltaView.headline} />
      </Block>

      <Block title="Lịch sử cũ (không có view)">
        <PromoScenarioCard result={legacyRetentionResult} />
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
