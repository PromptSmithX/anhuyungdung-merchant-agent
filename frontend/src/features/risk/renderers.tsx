import type { ToolOutput } from '@/contracts';
import { RiskList } from './components/RiskList';
import { ClvList } from './components/ClvList';

export const riskRenderers = {
  customers_at_risk: ({ data, compact }: { data: ToolOutput<'customers_at_risk'>; compact?: boolean }) => (
    <RiskList data={data} compact={compact} />
  ),
  customer_value: ({ data, compact }: { data: ToolOutput<'customer_value'>; compact?: boolean }) => (
    <ClvList data={data} compact={compact} />
  ),
};
