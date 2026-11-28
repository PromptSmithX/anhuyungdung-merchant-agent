import { cn } from '@/lib/utils';
import { IconChartPink, IconRefreshPink } from '@/ui/icons/partner/OverviewIcons';

export interface FinanceAssistantCardProps {
  onAnalyze?: () => void;
  onAddRevenue?: () => void;
  onRefresh?: () => void;
  className?: string;
}

const MONTHS = ['T06', 'T07', 'T08', 'T09', 'T10', 'T11'];

export function FinanceAssistantCard({
  onAnalyze,
  onAddRevenue,
  onRefresh,
  className,
}: FinanceAssistantCardProps) {
  return (
    <div
      className={cn(
        'w-full bg-surface border border-border rounded-2xl p-4 shadow-card flex flex-col justify-between select-none',
        className
      )}
    >
      {/* Header thẻ: icon biểu đồ hồng + tiêu đề */}
      <div className="flex items-center gap-2 mb-3">
        <IconChartPink size={22} className="shrink-0" />
        <h3 className="text-title font-bold text-text">Trợ thủ tài chính</h3>
      </div>

      {/* Khung biểu đồ nền xám-xanh rất nhạt với trục tháng */}
      <div className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col justify-between h-28">
        {/* Vùng vẽ đường gióng ngang mờ */}
        <div className="flex-1 flex flex-col justify-around py-1 opacity-40">
          <div className="w-full border-b border-dashed border-border" />
          <div className="w-full border-b border-dashed border-border" />
          <div className="w-full border-b border-dashed border-border" />
        </div>

        {/* Trục hoành các tháng: T06..T11 (T11 xanh dương gạch chân) */}
        <div className="flex items-center justify-between pt-1 border-t border-border">
          {MONTHS.map((m) => {
            const isActive = m === 'T11';
            return (
              <span
                key={m}
                className={cn(
                  'text-caption font-medium transition-colors',
                  isActive
                    ? 'text-partner-weekend font-bold border-b-2 border-partner-weekend pb-0.5'
                    : 'text-text-subtle'
                )}
              >
                {m}
              </span>
            );
          })}
        </div>
      </div>

      {/* Dòng "Doanh thu tháng này là 0đ, không thay đổi so với cùng kỳ" + icon refresh */}
      <div className="flex items-center justify-between gap-2 mt-3">
        <p className="text-caption text-text leading-snug flex-1">
          Doanh thu tháng này là <span className="font-bold text-success">0đ</span>, không thay đổi so với cùng kỳ
        </p>
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Cập nhật doanh thu"
          className="p-1 rounded-full text-brand hover:bg-brand-soft cursor-pointer transition-colors shrink-0"
        >
          <IconRefreshPink size={18} />
        </button>
      </div>

      {/* Link "Xem phân tích ›" */}
      <button
        type="button"
        onClick={onAnalyze}
        className="self-start mt-1 text-caption font-bold text-brand hover:opacity-80 cursor-pointer flex items-center gap-0.5"
      >
        <span>Xem phân tích</span>
        <span aria-hidden="true">›</span>
      </button>

      {/* Nút nét đứt hồng "+ Thêm doanh thu – Báo cáo chuẩn xác hơn" */}
      <button
        type="button"
        onClick={onAddRevenue}
        className="w-full mt-3 py-2 px-3 rounded-xl border border-dashed border-partner-dashed bg-brand-soft text-brand text-caption font-medium text-center cursor-pointer hover:bg-brand-surface transition-colors active:scale-98"
      >
        + Thêm doanh thu – Báo cáo chuẩn xác hơn
      </button>
    </div>
  );
}

export default FinanceAssistantCard;
