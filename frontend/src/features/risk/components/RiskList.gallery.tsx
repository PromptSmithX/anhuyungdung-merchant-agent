import { CustomersAtRiskOutputSchema, CustomerValueOutputSchema } from '@/contracts';
import riskRaw from '@/data/mock/fixtures/tiem-banh-an-nhien/customers_at_risk.json';
import clvRaw from '@/data/mock/fixtures/tiem-banh-an-nhien/customer_value.json';
import { RiskList, RiskListSkeleton, RiskListEmpty, RiskListError } from './RiskList';
import { ClvList, ClvListSkeleton, ClvListEmpty, ClvListError } from './ClvList';

const risk = CustomersAtRiskOutputSchema.parse(riskRaw);
const clv = CustomerValueOutputSchema.parse(clvRaw);

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="text-caption font-bold text-text-muted uppercase mt-2">{children}</h3>;
}

export function RiskListGallery() {
  return (
    <div className="flex flex-col gap-3 p-4 bg-bg">
      <Label>RiskList — đầy đủ</Label>
      <RiskList data={{ ...risk, customers: risk.customers.slice(0, 5) }} />
      <Label>RiskList — compact</Label>
      <div className="w-72">
        <RiskList data={risk} compact />
      </div>
      <Label>RiskList — loading</Label>
      <RiskListSkeleton />
      <Label>RiskList — empty</Label>
      <RiskListEmpty />
      <Label>RiskList — error</Label>
      <RiskListError onRetry={() => undefined} />

      <Label>ClvList — đầy đủ</Label>
      <ClvList data={clv} />
      <Label>ClvList — compact</Label>
      <div className="w-72">
        <ClvList data={clv} compact />
      </div>
      <Label>ClvList — loading</Label>
      <ClvListSkeleton />
      <Label>ClvList — empty</Label>
      <ClvListEmpty />
      <Label>ClvList — error</Label>
      <ClvListError onRetry={() => undefined} />
    </div>
  );
}

export default RiskListGallery;
