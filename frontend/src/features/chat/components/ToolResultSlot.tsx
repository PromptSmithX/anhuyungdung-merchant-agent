import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useToolRegistry } from '../toolRegistryContext';
import { getToolDetailRoute } from '../constants';
import { FallbackToolCard } from './FallbackToolCard';

export interface ToolResultSlotProps {
  name: string;
  data: unknown;
  compact?: boolean;
  className?: string;
}

export function ToolResultSlot({ name, data, compact = true, className }: ToolResultSlotProps) {
  const registry = useToolRegistry();
  const navigate = useNavigate();
  const Renderer = registry[name];
  const detailRoute = compact ? getToolDetailRoute(name) : null;

  return (
    <div className={cn('pl-10 min-w-0', className)}>
      {Renderer ? (
        <Renderer
          data={data as never}
          compact={compact}
          {...(detailRoute ? { onViewDetails: () => navigate(detailRoute) } : {})}
        />
      ) : (
        <FallbackToolCard name={name} data={data} detailRoute={detailRoute} />
      )}
    </div>
  );
}
