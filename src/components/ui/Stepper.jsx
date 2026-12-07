import { Minus, Plus } from 'lucide-react';

/**
 * Pengatur jumlah (- 0 +) dengan tombol kotak membulat 36px persis seperti acuan original.
 */
export default function Stepper({
  value = 0,
  onChange,
  min = 0,
  max = 999,
  itemLabel = 'jumlah',
  disabled = false,
}) {
  const numericValue = Number(value) || 0;

  const handleDecrement = () => {
    if (disabled || numericValue <= min) return;
    onChange?.(numericValue - 1);
  };

  const handleIncrement = () => {
    if (disabled || numericValue >= max) return;
    onChange?.(numericValue + 1);
  };

  return (
    <div
      className="inline-flex items-center gap-3"
      role="group"
      aria-label={`Atur ${itemLabel}`}
    >
      <button
        type="button"
        className="inline-flex h-9 w-9 items-center justify-center rounded-[9px] border border-[rgba(123,74,42,0.24)] bg-honey-pale text-brown-dark transition-all duration-150 hover:border-brown-dark hover:bg-honey active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
        onClick={handleDecrement}
        disabled={disabled || numericValue <= min}
        aria-label={`Kurangi ${itemLabel}`}
      >
        <Minus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
      </button>
      <span
        className="min-w-[28px] text-center text-[19px] font-extrabold text-brown-dark"
        aria-live="polite"
      >
        {numericValue}
      </span>
      <button
        type="button"
        className="inline-flex h-9 w-9 items-center justify-center rounded-[9px] border border-[rgba(123,74,42,0.24)] bg-honey-pale text-brown-dark transition-all duration-150 hover:border-brown-dark hover:bg-honey active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
        onClick={handleIncrement}
        disabled={disabled || numericValue >= max}
        aria-label={`Tambah ${itemLabel}`}
      >
        <Plus className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
      </button>
    </div>
  );
}
