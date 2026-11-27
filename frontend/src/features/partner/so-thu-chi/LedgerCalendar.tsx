import { cn } from '@/lib/utils';
import {
  DEFAULT_REFERENCE_DATE,
  getWeekDays,
  getMonthGrid,
  type CalendarDay,
} from './calendar';
import {
  IconDoubleChevronUp,
  IconDoubleChevronDown,
} from '@/ui/icons/partner/LedgerIcons';

export interface LedgerCalendarProps {
  period: 'week' | 'month';
  selectedDate?: string | null;
  onSelectDate: (dateString: string) => void;
  referenceDate?: string;
  todayStr?: string;
  isMonthCollapsed?: boolean;
  onToggleMonthCollapse?: () => void;
  className?: string;
}

const WEEK_HEADERS = [
  { label: 'T2', isWeekend: false },
  { label: 'T3', isWeekend: false },
  { label: 'T4', isWeekend: false },
  { label: 'T5', isWeekend: false },
  { label: 'T6', isWeekend: false },
  { label: 'T7', isWeekend: true },
  { label: 'CN', isWeekend: true },
];

/**
 * Lịch thu chi:
 * - Tuần: 1 hàng 7 ngày
 * - Tháng: Toàn bộ lưới các tuần trong tháng; dưới cùng có nút "Đóng lịch ⌃⌃"
 * - Tiêu đề T2-T6 xám/đen, T7-CN màu xanh partner-weekend
 * - Bấm chọn ngày: viền hồng thương hiệu
 */
export function LedgerCalendar({
  period,
  selectedDate,
  onSelectDate,
  referenceDate = DEFAULT_REFERENCE_DATE,
  todayStr = DEFAULT_REFERENCE_DATE,
  isMonthCollapsed = false,
  onToggleMonthCollapse,
  className,
}: LedgerCalendarProps) {
  const isMonth = period === 'month';
  const showFullGrid = isMonth && !isMonthCollapsed;

  const days: CalendarDay[] = showFullGrid
    ? getMonthGrid(referenceDate, todayStr)
    : getWeekDays(referenceDate, todayStr);

  return (
    <div className={cn('w-full px-4 pt-3 select-none', className)}>
      <div className="w-full bg-surface rounded-2xl p-3.5 border border-border/60 shadow-card flex flex-col">
        {/* Hàng thứ trong tuần */}
        <div className="grid grid-cols-7 gap-1.5 text-center text-body font-medium pb-1.5">
          {WEEK_HEADERS.map((header) => (
            <div
              key={header.label}
              className={cn(
                'flex items-center justify-center py-0.5',
                header.isWeekend ? 'text-partner-weekend font-semibold' : 'text-text'
              )}
            >
              {header.label}
            </div>
          ))}
        </div>

        {/* Lưới các ô ngày */}
        <div className="grid grid-cols-7 gap-1.5 pt-1">
          {days.map((day) => {
            const isSelected = selectedDate === day.dateString;
            const isToday = day.isToday;
            const isDimmed = day.isFuture || !day.isCurrentMonth;

            return (
              <button
                key={day.dateString}
                type="button"
                onClick={() => onSelectDate(day.dateString)}
                aria-label={`Ngày ${day.dayNumber}/${day.month}${isToday ? ', hôm nay' : ''}`}
                aria-pressed={isSelected}
                className={cn(
                  'aspect-square rounded-xl flex items-center justify-center text-body transition-all cursor-pointer',
                  isSelected
                    ? 'border-2 border-brand text-brand font-bold bg-brand-soft/30 shadow-xs'
                    : isToday
                    ? 'border border-text font-bold text-text bg-surface'
                    : isDimmed
                    ? 'border border-border/30 text-text-subtle/50 bg-surface/50'
                    : 'border border-border/60 text-text font-medium bg-surface hover:border-brand/40'
                )}
              >
                <span className={cn(isSelected && 'text-brand')}>{day.label}</span>
              </button>
            );
          })}
        </div>

        {/* Nút Đóng / Mở lịch (chỉ hiển thị ở chế độ tháng) */}
        {isMonth && (
          <div className="mt-3 pt-2 border-t border-border/40 flex justify-center">
            <button
              type="button"
              onClick={onToggleMonthCollapse}
              className="flex items-center justify-center gap-1.5 text-caption font-semibold text-text-muted hover:text-text py-1 px-4 rounded-full active:scale-95 transition-transform cursor-pointer"
            >
              <span>{isMonthCollapsed ? 'Mở lịch' : 'Đóng lịch'}</span>
              {isMonthCollapsed ? (
                <IconDoubleChevronDown size={14} className="shrink-0" />
              ) : (
                <IconDoubleChevronUp size={14} className="shrink-0" />
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default LedgerCalendar;
