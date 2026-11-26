import { cn } from '@/lib/utils';
import { SectionCard } from '@/patterns/SectionCard';
import { SectionHeader } from '@/patterns/SectionHeader';
import { HorizontalCarousel } from '@/patterns/HorizontalCarousel';
import { DEFAULT_RECOMMENDED } from '../types';

export interface RecommendedServicesProps {
  onItemClick?: (id: string, title: string) => void;
  onAllClick?: () => void;
  className?: string;
}

/**
 * RecommendedServices: Khối "MoMo đề xuất" dạng cuộn ngang
 */
export function RecommendedServices({
  onItemClick,
  onAllClick,
  className,
}: RecommendedServicesProps) {
  return (
    <SectionCard
      className={cn('select-none', className)}
      header={
        <SectionHeader
          title="MoMo đề xuất"
          action="all"
          onActionClick={onAllClick}
        />
      }
    >
      <div className="-mx-4 -mb-2">
        <HorizontalCarousel gap="sm" itemClassName="shrink-0" className="px-4 py-1">
          {DEFAULT_RECOMMENDED.map((item) => (
            <div
              key={item.id}
              role="button"
              tabIndex={0}
              onClick={() => onItemClick?.(item.id, item.title)}
              onKeyDown={(e) => e.key === 'Enter' && onItemClick?.(item.id, item.title)}
              className="w-28 p-2.5 rounded-md border border-border/80 bg-surface flex flex-col items-center text-center cursor-pointer hover:border-brand-border/60 hover:shadow-xs transition-all relative group shrink-0 outline-none"
            >
              {item.badge && (
                <span
                  className={cn(
                    'absolute top-1 right-1 px-1.5 py-0.5 rounded-full text-micro font-bold leading-none text-white',
                    item.badgeColor === 'accent' && 'bg-accent',
                    item.badgeColor === 'success' && 'bg-success',
                    item.badgeColor === 'brand' && 'bg-brand'
                  )}
                >
                  {item.badge}
                </span>
              )}

              <div className="w-10 h-10 mt-1 flex items-center justify-center transition-transform group-hover:scale-105">
                {item.icon}
              </div>

              <h4 className="mt-2 text-caption font-bold text-text truncate w-full">
                {item.title}
              </h4>
              <p className="mt-0.5 text-micro text-text-muted truncate w-full">
                {item.subtitle}
              </p>
            </div>
          ))}
        </HorizontalCarousel>
      </div>
    </SectionCard>
  );
}

export default RecommendedServices;
