import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { formatNumber } from '@/lib/format';

export interface TextFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label: string;
  variant?: 'default' | 'money';
  error?: string;
  helperText?: string;
  currencyUnit?: string;
  onChangeValue?: (val: string) => void;
  rawNumericValue?: number;
  /** Luôn nổi nhãn lên viền (kiểu MoMo: nhãn xám 14pt, placeholder 0đ hiện sẵn). */
  floatLabel?: boolean;
}

export function TextField({
  className,
  label,
  variant = 'default',
  error,
  helperText,
  currencyUnit = 'đ',
  value,
  defaultValue,
  disabled,
  onChangeValue,
  placeholder,
  floatLabel = false,
  ...props
}: TextFieldProps) {
  const [isFocused, setIsFocused] = useState(false);
  const [internalVal, setInternalVal] = useState<string>(
    value !== undefined
      ? String(value)
      : defaultValue !== undefined
      ? String(defaultValue)
      : ''
  );

  const currentVal = value !== undefined ? String(value) : internalVal;
  const isFilled = currentVal.length > 0 || floatLabel;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value;
    if (variant === 'money') {
      // Strip out non-digits (remove 'đ', '.', spaces)
      input = input.replace(/\D/g, '');
    }
    setInternalVal(input);
    onChangeValue?.(input);
  };

  // For money: display inline "100.000đ" or empty placeholder "0đ"
  let displayValue = currentVal;
  if (variant === 'money') {
    if (currentVal) {
      displayValue = `${formatNumber(Number(currentVal) || 0)}${currencyUnit}`;
    } else {
      displayValue = '';
    }
  }

  const defaultPlaceholder = variant === 'money' ? (placeholder || `0${currencyUnit}`) : placeholder;

  return (
    <div className={cn('relative w-full flex flex-col gap-1', className)}>
      <div
        className={cn(
          'relative w-full rounded-md border bg-surface transition-all px-3.5',
          variant === 'money' ? 'h-14 min-h-14 py-1.5' : 'h-12 min-h-12 py-2',
          error
            ? 'border-danger focus-within:border-danger focus-within:ring-1 focus-within:ring-danger'
            : isFocused
            ? floatLabel
              ? 'border-brand'
              : 'border-brand ring-1 ring-brand/30'
            : 'border-border hover:border-text-muted/60',
          disabled && 'opacity-60 cursor-not-allowed bg-bg'
        )}
      >
        {/* Floating Label cutting top border (~13pt) */}
        <label
          className={cn(
            'absolute left-3 transition-all pointer-events-none select-none px-1 bg-surface font-medium',
            isFocused || isFilled
              ? floatLabel
                ? '-top-3 text-body'
                : '-top-2.5 text-caption'
              : variant === 'money'
              ? 'top-4 text-body'
              : 'top-3.5 text-body',
            error
              ? 'text-danger'
              : isFocused && !floatLabel
              ? 'text-brand'
              : 'text-text-subtle'
          )}
        >
          {label}
        </label>

        <div className="flex items-center h-full w-full pt-1">
          <input
            type="text"
            inputMode={variant === 'money' ? 'numeric' : undefined}
            value={displayValue}
            placeholder={defaultPlaceholder}
            disabled={disabled}
            onChange={handleInputChange}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className={cn(
              'w-full bg-transparent text-text focus:outline-none caret-brand',
              floatLabel ? 'placeholder:text-text-subtle/60' : 'placeholder:text-text-subtle',
              variant === 'money'
                ? 'text-heading font-semibold tabular-nums tracking-tight'
                : 'text-body font-medium'
            )}
            {...props}
          />
        </div>
      </div>

      {error ? (
        <span className="text-caption text-danger px-1 font-medium">{error}</span>
      ) : helperText ? (
        <span className="text-caption text-text-muted px-1">{helperText}</span>
      ) : null}
    </div>
  );
}
