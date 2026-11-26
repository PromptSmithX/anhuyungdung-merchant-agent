import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';
import { AppHeader } from '@/patterns/AppHeader';
import { useFrameToast } from '@/patterns';
import { Chip } from '@/ui/Chip';
import { EmptyState } from '@/ui/EmptyState';
import { SearchPill } from '@/ui/SearchPill';
import { IconEmptyBox } from '@/ui/icons';
import { RECEIVE_HISTORY_FILTERS } from '@/features/momo-shell';
import { ReceiveMoneyLayout } from './ReceiveMoneyLayout';

/** /nhan-tien/lich-su (nhan_tien/3): Lịch sử nhận tiền: trạng thái rỗng. */
export function ReceiveMoneyHistoryScreen() {
  const navigate = useNavigate();
  const { comingSoon, host: toastHost } = useFrameToast();
  const [filter, setFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  return (
    <ReceiveMoneyLayout activePath="/nhan-tien/lich-su" frameOverlay={toastHost}>
      <AppHeader
        variant="sub"
        title="Lịch sử nhận tiền"
        showBack={false}
        statusBar
        className="pt-15 pb-2.75 shrink-0"
        onHome={() => navigate('/')}
        onSupport={() => comingSoon('Hỗ trợ')}
      />
      <div className="h-3 shrink-0" aria-hidden="true" />

      <section className="flex-1 mb-3 bg-surface">
        <div className="px-4 pt-3 flex items-center justify-between gap-3">
          <h2 className="text-subheading font-semibold text-text">Nhận tiền gần đây</h2>
          <SearchPill
            className="h-7.5 w-31.5 px-2.5 gap-2 shrink-0 border-border [&_input]:text-body [&_input]:text-text [&_input]:placeholder:text-text"
            icon={<Search size={15} strokeWidth={2.4} className="text-text" />}
            placeholder="Tìm giao dịch"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="mt-3 px-4 flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
          {RECEIVE_HISTORY_FILTERS.map((f) => (
            <Chip
              key={f.id}
              variant="filter"
              selected={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                'shrink-0 h-8.5 px-3.5',
                filter === f.id
                  ? 'border-2 border-brand-border text-brand-border ring-3 ring-brand/15'
                  : 'bg-bg/80 text-text-muted'
              )}
            >
              {f.label}
            </Chip>
          ))}
        </div>

        <EmptyState
          className="min-h-0 p-0 pt-1"
          titleClassName="text-subheading max-w-none px-6 leading-6 text-text"
          illustration={<IconEmptyBox size={62} />}
          title="Bạn không có giao dịch nhận tiền nào gần đây"
        />
      </section>
    </ReceiveMoneyLayout>
  );
}

export default ReceiveMoneyHistoryScreen;
