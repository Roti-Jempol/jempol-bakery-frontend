import { useId } from 'react';
import { cn } from '@/lib/utils';

/**
 * Kolom input teks panjang (textarea) dengan tampilan persis acuan Jempol Bakery.
 */
export default function Textarea({
  label,
  error = '',
  helper = '',
  rows = 4,
  id,
  className = '',
  required = false,
  ...props
}) {
  const generatedId = useId();
  const textareaId = id || generatedId;
  const helperId = helper ? `${textareaId}-helper` : undefined;
  const errorId = error ? `${textareaId}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {label && (
        <label htmlFor={textareaId} className="text-[14.5px] font-bold text-brown-dark">
          {label}
          {required && (
            <span className="text-status-error" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={cn(
          'min-h-[120px] w-full resize-y rounded-[10px] border border-[rgba(123,74,42,0.28)] bg-cream-card px-[14px] py-2 font-sans text-[15px] font-medium leading-[1.4] text-brown-dark transition-all duration-150',
          'placeholder:text-brown-medium/85',
          'focus:border-brown-dark focus:outline-none focus:shadow-[0_0_0_3px_rgba(244,185,58,0.25)]',
          'disabled:cursor-not-allowed disabled:bg-cream-dark disabled:opacity-75',
          error && 'border-status-error'
        )}
        {...props}
      />
      {error && (
        <p id={errorId} className="text-[15px] font-bold text-status-error" role="alert">
          {error}
        </p>
      )}
      {!error && helper && (
        <p id={helperId} className="text-[15px] text-brown-medium">
          {helper}
        </p>
      )}
    </div>
  );
}
