import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Pengatur jumlah (- 0 +) dengan tombol kotak membulat.
 * Mendukung ukuran 'md' (default) dan 'sm' (kompak untuk grid kartu).
 */
export default function Stepper({
  value = 0,
  onChange,
  min = 0,
  max = 999,
  itemLabel = 'jumlah',
  disabled = false,
  size = 'md',
}) {
  const numericValue = Number(value) || 0;
  const isSmall = size === 'sm';

  const handleDecrement = () => {
    if (disabled || numericValue <= min) return;
    onChange?.(numericValue - 1);
  };

  const handleIncrement = () => {
    if (disabled || numericValue >= max) return;
    onChange?.(numericValue + 1);
  };

  const buttonClass = cn(
    'inline-flex items-center justify-center rounded-[8px] border border-[rgba(123,74,42,0.24)] bg-honey-pale text-brown-dark transition-all duration-150 hover:border-brown-dark hover:bg-honey active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer',
    isSmall ? 'h-7 w-7' : 'h-9 w-9 rounded-[9px]'
  );

  return (
    <div
      className={cn('inline-flex items-center', isSmall ? 'gap-1.5' : 'gap-3')}
      role="group"
      aria-label={`Atur ${itemLabel}`}
    >
      <button
        type="button"
        className={buttonClass}
        onClick={handleDecrement}
        disabled={disabled || numericValue <= min}
        aria-label={`Kurangi ${itemLabel}`}
      >
        <Minus
          className={cn('stroke-[2.5]', isSmall ? 'h-3.5 w-3.5' : 'h-4 w-4')}
          aria-hidden="true"
        />
      </button>
      <span
        className={cn(
          'text-center font-extrabold text-brown-dark',
          isSmall ? 'min-w-[22px] text-[15px]' : 'min-w-[28px] text-[19px]'
        )}
        aria-live="polite"
      >
        {numericValue}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={handleIncrement}
        disabled={disabled || numericValue >= max}
        aria-label={`Tambah ${itemLabel}`}
      >
        <Plus
          className={cn('stroke-[2.5]', isSmall ? 'h-3.5 w-3.5' : 'h-4 w-4')}
          aria-hidden="true"
        />
      </button>
    </div>
  );
}
