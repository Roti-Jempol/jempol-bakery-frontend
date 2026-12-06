import { useId } from 'react';
import { cn } from '@/lib/utils';

const DEFAULT_CHANNELS = [
  { value: 'toko', label: 'Toko' },
  { value: 'mobil', label: 'Mobil' },
  { value: 'online', label: 'Online' },
];

/**
 * Kontrol pilihan jalur penjualan 3 opsi (Toko, Mobil, Online) persis seperti acuan original.
 */
export default function SegmentedControl({
  label,
  options = DEFAULT_CHANNELS,
  value,
  onChange,
  className = '',
}) {
  const groupId = useId();

  return (
    <div className={cn('flex w-full flex-col gap-2', className)}>
      {label && (
        <span id={groupId} className="text-[17px] font-extrabold text-brown-dark">
          {label}
        </span>
      )}
      <div
        role="radiogroup"
        aria-labelledby={label ? groupId : undefined}
        className="grid max-w-[440px] grid-cols-3 gap-2"
      >
        {options.map((opt) => {
          const item =
            typeof opt === 'string' ? { value: opt, label: opt } : opt;
          const isActive = item.value === value;

          return (
            <button
              key={item.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange?.(item.value)}
              className={cn(
                'min-h-[38px] rounded-btn border px-3 py-1.5 font-sans text-[14px] font-semibold transition-all duration-150 cursor-pointer',
                isActive
                  ? 'border-honey-hover bg-honey text-brown-dark'
                  : 'border-[rgba(123,74,42,0.22)] bg-cream-card text-brown-dark hover:border-brown-medium hover:bg-honey-pale'
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
