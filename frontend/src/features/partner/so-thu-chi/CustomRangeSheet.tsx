import { useEffect, useId, useState } from 'react';
import { parseDate } from '@/lib/format';
import { BottomSheet } from '@/patterns';
import { Button } from '@/ui';
import { IconCalendarRange } from '@/ui/icons/partner/LedgerAnalyticsIcons';
import { addLocalDays, diffLocalDays } from './dateRange';

export interface CustomRangeSelection {
  startDate: string;
  endDateExclusive: string;
}

export interface CustomRangeSheetProps {
  open: boolean;
  minDate: string;
  maxDateInclusive: string;
  initialStartDate?: string;
  initialEndDate?: string;
  onApply: (range: CustomRangeSelection) => void;
  onClose: () => void;
}

const MAX_RANGE_DAYS = 180;

function formatDdMmYyyy(localDate: string): string {
  const d = parseDate(localDate);
  if (Number.isNaN(d.getTime())) return localDate;
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function validateRange(
  startDate: string,
  endDate: string,
  minDate: string,
  maxDateInclusive: string
): string | null {
  if (!startDate || !endDate) {
    return 'Vui lòng chọn đầy đủ ngày bắt đầu và ngày kết thúc.';
  }
  if (endDate < startDate) {
    return 'Ngày kết thúc không được trước ngày bắt đầu.';
  }
  if (startDate < minDate || endDate > maxDateInclusive) {
    return `Khoảng ngày phải nằm trong phạm vi ${formatDdMmYyyy(minDate)} – ${formatDdMmYyyy(
      maxDateInclusive
    )}.`;
  }
  const endDateExclusive = addLocalDays(endDate, 1);
  const spanDays = diffLocalDays(startDate, endDateExclusive);
  if (spanDays > MAX_RANGE_DAYS) {
    return `Khoảng thời gian tùy chỉnh tối đa ${MAX_RANGE_DAYS} ngày (đang chọn ${spanDays} ngày).`;
  }
  return null;
}

/**
 * Bottom sheet chọn khoảng ngày tùy chỉnh trong giới hạn [minDate, maxDateInclusive], tối đa 180 ngày.
 */
export function CustomRangeSheet({
  open,
  minDate,
  maxDateInclusive,
  initialStartDate,
  initialEndDate,
  onApply,
  onClose,
}: CustomRangeSheetProps) {
  const startId = useId();
  const endId = useId();

  const [startDate, setStartDate] = useState(initialStartDate ?? minDate);
  const [endDate, setEndDate] = useState(initialEndDate ?? maxDateInclusive);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStartDate(initialStartDate ?? minDate);
      setEndDate(initialEndDate ?? maxDateInclusive);
      setErrorMessage(null);
    }
  }, [open, initialStartDate, initialEndDate, minDate, maxDateInclusive]);

  const handleStartChange = (nextStart: string) => {
    setStartDate(nextStart);
    if (errorMessage) {
      setErrorMessage(validateRange(nextStart, endDate, minDate, maxDateInclusive));
    }
  };

  const handleEndChange = (nextEnd: string) => {
    setEndDate(nextEnd);
    if (errorMessage) {
      setErrorMessage(validateRange(startDate, nextEnd, minDate, maxDateInclusive));
    }
  };

  const handleApply = () => {
    const validationError = validateRange(startDate, endDate, minDate, maxDateInclusive);
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }
    onApply({
      startDate,
      endDateExclusive: addLocalDays(endDate, 1),
    });
  };

  const currentValidation = validateRange(startDate, endDate, minDate, maxDateInclusive);
  const selectedDays =
    currentValidation === null
      ? diffLocalDays(startDate, addLocalDays(endDate, 1))
      : null;

  return (
    <BottomSheet
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
      title="Chọn khoảng thời gian"
      description={`Từ ${formatDdMmYyyy(minDate)} đến ${formatDdMmYyyy(
        maxDateInclusive
      )} · Tối đa ${MAX_RANGE_DAYS} ngày`}
      footer={
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="secondary"
            className="flex-1"
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="button"
            variant="primary"
            className="flex-1"
            onClick={handleApply}
          >
            Áp dụng
          </Button>
        </div>
      }
    >
      <div className="flex flex-col gap-4 py-1">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={startId}
            className="text-body font-semibold text-text flex items-center gap-1.5"
          >
            <IconCalendarRange size={16} className="text-brand shrink-0" />
            <span>Từ ngày</span>
          </label>
          <input
            id={startId}
            type="date"
            value={startDate}
            min={minDate}
            max={maxDateInclusive}
            onChange={(e) => handleStartChange(e.target.value)}
            className="w-full h-11 px-3 rounded-md border border-border bg-surface text-body text-text tabular focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={endId}
            className="text-body font-semibold text-text flex items-center gap-1.5"
          >
            <IconCalendarRange size={16} className="text-brand shrink-0" />
            <span>Đến ngày</span>
          </label>
          <input
            id={endId}
            type="date"
            value={endDate}
            min={minDate}
            max={maxDateInclusive}
            onChange={(e) => handleEndChange(e.target.value)}
            className="w-full h-11 px-3 rounded-md border border-border bg-surface text-body text-text tabular focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand"
          />
        </div>

        {errorMessage ? (
          <p
            role="alert"
            className="text-caption font-medium text-danger bg-danger/10 rounded-md px-3 py-2"
          >
            {errorMessage}
          </p>
        ) : (
          selectedDays !== null && (
            <p className="text-caption text-text-muted bg-bg rounded-md px-3 py-2 tabular">
              Đang chọn khoảng <strong className="text-text">{selectedDays} ngày</strong> ({formatDdMmYyyy(startDate)} – {formatDdMmYyyy(endDate)})
            </p>
          )
        )}
      </div>
    </BottomSheet>
  );
}

export default CustomRangeSheet;
