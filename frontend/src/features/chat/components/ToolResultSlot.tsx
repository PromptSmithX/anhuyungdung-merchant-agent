import { cn } from '@/lib/utils';
import { useToolRegistry } from '../toolRegistryContext';
import { FallbackToolCard } from './FallbackToolCard';

export interface ToolResultSlotProps {
  name: string;
  data: unknown;
  compact?: boolean;
  className?: string;
}

export function ToolResultSlot({ name, data, compact = true, className }: ToolResultSlotProps) {
  const registry = useToolRegistry();
  const Renderer = registry[name];
  return (
    <div className={cn('pl-10 min-w-0', className)}>
      {Renderer ? (
        <Renderer data={data as never} compact={compact} />
      ) : (
        <FallbackToolCard name={name} data={data} />
      )}
    </div>
  );
}
