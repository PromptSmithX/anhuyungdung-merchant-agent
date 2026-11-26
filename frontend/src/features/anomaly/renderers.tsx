import type { ToolOutput } from '@/contracts';
import { AnomalyAlert } from './components/AnomalyAlert';

export const anomalyRenderers = {
  detect_anomaly: ({ data, compact }: { data: ToolOutput<'detect_anomaly'>; compact?: boolean }) => (
    <AnomalyAlert data={data} compact={compact} />
  ),
};
