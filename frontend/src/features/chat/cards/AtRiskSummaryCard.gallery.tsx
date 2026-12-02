import type { ReactNode } from 'react';
import { ChatTurnSchema, LedgerResponseSchema } from '@/contracts';
import chatTurnsFixture from '@/data/mock/fixtures/merchant-api/chat-turns.json';
import ledgerTodayFixture from '@/data/mock/fixtures/merchant-api/ledger-today.json';
import { AtRiskSummaryCard, type AtRiskSummaryUiCard } from './AtRiskSummaryCard';

const parsedLedger = LedgerResponseSchema.parse(ledgerTodayFixture);
const customers = parsedLedger.data!.customers!;

const legacyCard: AtRiskSummaryUiCard = {
  kind: 'at_risk_summary',
  evidenceId: 'gallery-risk-legacy',
  title: 'Nhóm người thanh toán cần quan tâm (180 ngày)',
  atRiskCount: customers.atRiskCount,
  eligibleCount: customers.eligibleCount,
  identificationCoverage: customers.identificationCoverage,
  referencePaymentValue: customers.referencePaymentValue,
  aliases: ['Khách #A12', 'Khách #B08', 'Khách #C19', 'Khách #D04'],
};

const customersTurn = ChatTurnSchema.parse(chatTurnsFixture.turns[4].turn);
const v2Card = customersTurn.uiCards[0] as AtRiskSummaryUiCard;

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

export function AtRiskSummaryCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <Block title="AtRiskSummaryCard v2 (đầy đủ profile từ chat-turns.json)">
        <AtRiskSummaryCard card={v2Card} />
      </Block>

      <Block title="Nhóm đông nhất nổi bật; nhóm trên 60 ngày bằng 0">
        <AtRiskSummaryCard card={{
          ...v2Card,
          profile: {
            ...v2Card.profile!,
            recencyBands: [
              { key: 'lt_30d', label: 'Dưới 30 ngày', share: 0.75, count: 36 },
              { key: '30_60d', label: '30–60 ngày', share: 0.25, count: 12 },
              { key: 'gt_60d', label: 'Trên 60 ngày', share: 0, count: 0 },
            ],
          },
        }} />
      </Block>

      <Block title="AtRiskSummaryCard cũ (không có profile, từ ledger-today.json)">
        <AtRiskSummaryCard card={legacyCard} />
      </Block>

      <Block title="Đang tải / Trống / Lỗi">
        <div className="flex flex-col gap-3">
          <AtRiskSummaryCard loading />
          <AtRiskSummaryCard card={null} />
          <AtRiskSummaryCard error="Không thể tải dữ liệu khách hàng." onRetry={() => undefined} />
        </div>
      </Block>
    </div>
  );
}

export default AtRiskSummaryCardGallery;
