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
    <div
      className={cn(
        'w-full bg-surface rounded-2xl border border-partner-orange/20 shadow-card p-4 select-none',
        className
      )}
    >
      <h3 className="text-title font-extrabold text-text mb-3">
        Điều kiện sở hữu đặc quyền
      </h3>

      <div className="space-y-3.5">
        {PRIVILEGE_CONDITIONS.map((cond) => (
          <div key={cond.id} className="flex items-start gap-3">
            <div className="shrink-0 mt-0.5">
              {cond.iconType === 'user' ? (
                <FinanceVerifiedUserIcon size={22} className="text-brand" />
              ) : (
                <FinanceSpeakerIcon size={22} className="text-brand" />
              )}
            </div>
            <p className="text-body text-text leading-snug">{cond.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default PrivilegeConditions;
