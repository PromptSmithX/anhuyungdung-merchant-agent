import { cn } from '@/lib/utils';
import { DISCLAIMER_TEXT } from './data';

export interface FinanceDisclaimerProps {
  className?: string;
}

export function FinanceDisclaimer({ className }: FinanceDisclaimerProps) {
  return (
    <div className={cn('w-full px-3 pt-3 pb-2 select-none', className)}>
      <p className="text-label text-text-subtle leading-relaxed text-justify">
        {DISCLAIMER_TEXT}
      </p>
    </div>
  );
}

export default FinanceDisclaimer;
