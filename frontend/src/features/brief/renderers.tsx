import type { ToolOutput } from '@/contracts';
import { BriefCard } from './components/BriefCard';

export const briefRenderers = {
  morning_brief: ({ data, compact }: { data: ToolOutput<'morning_brief'>; compact?: boolean }) => (
    <BriefCard data={data} compact={compact} />
  ),
};
