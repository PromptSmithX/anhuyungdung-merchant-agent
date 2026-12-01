import type { ReactNode } from 'react';
import { LedgerResponseSchema } from '@/contracts';
import ledgerTodayFixture from '@/data/mock/fixtures/merchant-api/ledger-today.json';
import { AtRiskSummaryCard, type AtRiskSummaryUiCard } from './AtRiskSummaryCard';

const parsedLedger = LedgerResponseSchema.parse(ledgerTodayFixture);
const customers = parsedLedger.data!.customers!;

const sampleCard: AtRiskSummaryUiCard = {
  kind: 'at_risk_summary',
  evidenceId: 'gallery-risk-1',
  title: 'Nhóm người thanh toán cần quan tâm (180 ngày)',
  atRiskCount: customers.atRiskCount,
  eligibleCount: customers.eligibleCount,
  identificationCoverage: customers.identificationCoverage,
  referencePaymentValue: customers.referencePaymentValue,
  aliases: ['Khách #A12', 'Khách #B08', 'Khách #C19', 'Khách #D04'],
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

export function AtRiskSummaryCardGallery() {
  return (
    <div className="flex flex-col gap-4 p-4 bg-bg max-w-md mx-auto">
      <Block title="AtRiskSummaryCard từ fixture ledger-today.json">
        <AtRiskSummaryCard card={sampleCard} />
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
