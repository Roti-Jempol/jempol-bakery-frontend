import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Kolom input teks standar dengan label terhubung, teks bantu, tombol lihat kata sandi, dan pesan error merah.
 */
export default function Input({
  label,
  type = 'text',
  prefix = '',
  error = '',
  helper = '',
  compact = false,
  id,
  className = '',
  required = false,
  ...props
}) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const helperId = helper ? `${inputId}-helper` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  const isPassword = type === 'password';
  const [showPassword, setShowPassword] = useState(false);
  const inputType = isPassword && showPassword ? 'text' : type;

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {label && (
        <label htmlFor={inputId} className="text-[14.5px] font-bold text-brown-dark">
          {label}
          {required && (
            <span className="text-status-error" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <div className="relative flex items-center">
        {prefix && (
          <span
            className="pointer-events-none absolute left-[14px] select-none text-[14.5px] font-bold text-brown-dark"
            aria-hidden="true"
          >
            {prefix}
          </span>
        )}
        <input
          id={inputId}
          type={inputType}
          required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          className={cn(
            'w-full border bg-cream-card font-sans font-medium text-brown-dark transition-all duration-150',
            'placeholder:text-brown-medium/85',
            'focus:border-brown-dark focus:outline-none focus:shadow-[0_0_0_3px_rgba(244,185,58,0.25)]',
            'disabled:cursor-not-allowed disabled:bg-cream-dark disabled:opacity-75',
            compact
              ? 'h-[34px] min-h-[34px] rounded-[8px] border-[rgba(123,74,42,0.24)] px-3 py-0 text-[13.5px] leading-[1.2]'
              : 'min-h-[42px] rounded-[10px] border-[rgba(123,74,42,0.28)] px-[14px] py-2 text-[15px] leading-[1.4]',
            prefix && 'pl-[44px]',
            isPassword && 'pr-[46px]',
            error && 'border-status-error'
          )}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="absolute right-1 inline-flex h-[34px] w-[34px] items-center justify-center rounded-xs border-0 bg-transparent text-brown-dark transition-colors hover:bg-honey-pale cursor-pointer"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={
              showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
            }
            aria-pressed={showPassword}
          >
            {showPassword ? (
              <EyeOff className="h-[22px] w-[22px] stroke-[2.2]" aria-hidden="true" />
            ) : (
              <Eye className="h-[22px] w-[22px] stroke-[2.2]" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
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
