import type { ToolOutput } from '@/contracts';
import { SegmentList } from './components/SegmentList';

export const segmentRenderers = {
  segment_customers: ({ data, compact }: { data: ToolOutput<'segment_customers'>; compact?: boolean }) => (
    <SegmentList data={data} compact={compact} />
  ),
};
