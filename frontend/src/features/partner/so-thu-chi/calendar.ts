export interface CalendarDay {
  dateString: string; // YYYY-MM-DD
  dayNumber: number;
  month: number;
  year: number;
  label: string; // "27" hoặc "1/11" nếu là ngày đầu tháng
  isCurrentMonth: boolean;
  isToday: boolean;
  isFuture: boolean;
  isWeekend: boolean; // T7 hoặc CN (dayIndex 5 hoặc 6)
}

/**
 * Ngày tham chiếu mặc định dùng làm fallback cho fixture/gallery: 30/11/2026 (Thứ 2).
 * Runtime luôn truyền `snapshot.referenceLocalDate` từ API/session, không dùng giá trị này hay Date.now().
 */
export const DEFAULT_REFERENCE_DATE = '2026-11-30';

/**
 * Chuyển đổi thành chuỗi YYYY-MM-DD theo giờ địa phương
 */
export function toDateString(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function parseDate(str: string): Date {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/**
 * Tính ngày bắt đầu (Thứ 2) và kết thúc (Chủ nhật) của tuần chứa `baseDate`
 */
export function getWeekRange(baseDateStr: string = DEFAULT_REFERENCE_DATE): { start: Date; end: Date } {
  const base = parseDate(baseDateStr);
  const dayOfWeek = base.getDay(); // 0: CN, 1: T2, ..., 6: T7
  // Khoảng cách lùi về Thứ 2
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(base.getFullYear(), base.getMonth(), base.getDate() + diffToMonday);
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

  return { start: monday, end: sunday };
}

/**
 * Lấy danh sách 7 ngày trong tuần chứa `baseDateStr`
 */
export function getWeekDays(
  baseDateStr: string = DEFAULT_REFERENCE_DATE,
  todayStr: string = DEFAULT_REFERENCE_DATE
): CalendarDay[] {
  const { start } = getWeekRange(baseDateStr);
  const days: CalendarDay[] = [];

  for (let i = 0; i < 7; i++) {
    const cur = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const dateString = toDateString(cur);
    const dayNumber = cur.getDate();
    const month = cur.getMonth() + 1;
    const year = cur.getFullYear();

    days.push({
      dateString,
      dayNumber,
      month,
      year,
      label: dayNumber === 1 ? `1/${month}` : String(dayNumber),
      isCurrentMonth: true,
      isToday: dateString === todayStr,
      isFuture: dateString > todayStr,
      isWeekend: i === 5 || i === 6, // T7 (i=5), CN (i=6)
    });
  }

  return days;
}

/**
 * Lấy toàn bộ lưới ngày trong tháng chứa `baseDateStr` (bắt đầu từ Thứ 2, bao gồm ngày đệm trước/sau)
 */
export function getMonthGrid(
  baseDateStr: string = DEFAULT_REFERENCE_DATE,
  todayStr: string = DEFAULT_REFERENCE_DATE
): CalendarDay[] {
  const base = parseDate(baseDateStr);
  const year = base.getFullYear();
  const month = base.getMonth(); // 0-based

  // Ngày đầu tháng
  const firstDayOfMonth = new Date(year, month, 1);
  const firstDayOfWeek = firstDayOfMonth.getDay(); // 0: CN, 1: T2,...
  const diffToMonday = firstDayOfWeek === 0 ? -6 : 1 - firstDayOfWeek;

  // Ngày bắt đầu hàng 1 của lịch
  const gridStart = new Date(year, month, 1 + diffToMonday);

  // Ngày cuối tháng
  const lastDayOfMonth = new Date(year, month + 1, 0);
  const totalMonthDays = lastDayOfMonth.getDate();

  // Tính số ô cần hiển thị (bội số của 7)
  const daysBefore = Math.abs(diffToMonday);
  const totalDaysNeeded = Math.ceil((daysBefore + totalMonthDays) / 7) * 7;

  const days: CalendarDay[] = [];
  for (let i = 0; i < totalDaysNeeded; i++) {
    const cur = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    const dateString = toDateString(cur);
    const dayNumber = cur.getDate();
    const curMonth = cur.getMonth() + 1;
    const curYear = cur.getFullYear();
    const colIndex = i % 7;

    days.push({
      dateString,
      dayNumber,
      month: curMonth,
      year: curYear,
      label: dayNumber === 1 ? `1/${curMonth}` : String(dayNumber),
      isCurrentMonth: cur.getMonth() === month,
      isToday: dateString === todayStr,
      isFuture: dateString > todayStr,
      isWeekend: colIndex === 5 || colIndex === 6,
    });
  }

  return days;
}

/**
 * Định dạng nhãn doanh thu ngày: "Doanh thu ngày 27/11"
 */
export function formatRevenueDayLabel(dateStr: string): string {
  const d = parseDate(dateStr);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  return `Doanh thu ngày ${day}/${month}`;
}

/**
 * Định dạng nhãn doanh thu tuần: "Doanh thu tuần 23/11 - 29/11"
 */
export function formatRevenueWeekLabel(baseDateStr: string = DEFAULT_REFERENCE_DATE): string {
  const { start, end } = getWeekRange(baseDateStr);
  const startDay = String(start.getDate()).padStart(2, '0');
  const startMonth = String(start.getMonth() + 1).padStart(2, '0');
  const endDay = String(end.getDate()).padStart(2, '0');
  const endMonth = String(end.getMonth() + 1).padStart(2, '0');

  return `Doanh thu tuần ${startDay}/${startMonth} - ${endDay}/${endMonth}`;
}

/**
 * Định dạng nhãn doanh thu tháng: "Doanh thu tháng 11/2026"
 */
export function formatRevenueMonthLabel(baseDateStr: string = DEFAULT_REFERENCE_DATE): string {
  const d = parseDate(baseDateStr);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `Doanh thu tháng ${month}/${year}`;
}

/**
 * Lấy nhãn tháng trước cho banner "Nhìn lại doanh thu tháng 10/2026"
 */
export function getPreviousMonthBannerText(baseDateStr: string = DEFAULT_REFERENCE_DATE): string {
  const d = parseDate(baseDateStr);
  const prevMonthDate = new Date(d.getFullYear(), d.getMonth() - 1, 1);
  const m = String(prevMonthDate.getMonth() + 1).padStart(2, '0');
  const y = prevMonthDate.getFullYear();
  return `Nhìn lại doanh thu tháng ${m}/${y}`;
}
