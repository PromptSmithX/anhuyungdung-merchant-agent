import { cn } from '@/lib/utils';
import { PRIVILEGE_CONDITIONS } from './data';
import {
  FinanceVerifiedUserIcon,
  FinanceSpeakerIcon,
} from '@/ui/icons/partner/FinanceIcons';

export interface PrivilegeConditionsProps {
  className?: string;
}

export function PrivilegeConditions({ className }: PrivilegeConditionsProps) {
  return (
    <section
      className={cn(
        'w-full bg-partner-yellow-banner rounded-lg border border-partner-yellow-border p-4 flex flex-col gap-2.5 select-none',
        className
      )}
    >
      <h2 className="text-title font-bold text-text">
        Điều kiện sở hữu đặc quyền
      </h2>

      <div className="space-y-2.5">
        {PRIVILEGE_CONDITIONS.map((cond) => (
          <div key={cond.id} className="flex items-start gap-2.5">
            <div className="shrink-0 mt-0.5">
              {cond.iconType === 'user' ? (
                <FinanceVerifiedUserIcon size={18} className="text-brand" />
              ) : (
                <FinanceSpeakerIcon size={18} className="text-brand" />
              )}
            </div>
            <p className="text-caption text-text leading-snug">
              {cond.text}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default PrivilegeConditions;
