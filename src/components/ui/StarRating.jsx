import { useState, useId } from 'react';
import { cn } from '@/lib/utils';

const SIZE_CLASSES = {
  sm: 'text-[22px]',
  md: 'text-[36px]',
  lg: 'text-[44px]',
};

/**
 * Penilaian bintang 1–5 yang mendukung mode interaktif dan mode baca-saja (readOnly).
 */
export default function StarRating({
  label = '',
  value = 0,
  onChange,
  readOnly = false,
  size = 'md',
}) {
  const [hovered, setHovered] = useState(0);
  const labelId = useId();
  const activeValue = hovered || value;
  const starSize = SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <div className="flex flex-col gap-2">
      {label && (
        <span id={labelId} className="text-[14.5px] font-bold text-brown-dark">
          {label}
        </span>
      )}
      <div
        role={readOnly ? 'img' : 'radiogroup'}
        aria-labelledby={label ? labelId : undefined}
        aria-label={readOnly ? `Penilaian ${value} dari 5 bintang` : undefined}
        className="inline-flex items-center gap-1"
        onMouseLeave={() => !readOnly && setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= activeValue;
          if (readOnly) {
            return (
              <span
                key={star}
                className={cn(
                  'leading-none',
                  starSize,
                  filled ? 'text-honey-hover' : 'text-brown-medium'
                )}
                aria-hidden="true"
              >
                {filled ? '★' : '☆'}
              </span>
            );
          }

          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`Beri ${star} bintang`}
              className={cn(
                'inline-flex items-center justify-center rounded-[9px] border-0 bg-transparent leading-none transition-transform duration-150 hover:scale-110 cursor-pointer',
                starSize,
                filled ? 'text-honey-hover' : 'text-brown-medium'
              )}
              onMouseEnter={() => setHovered(star)}
              onClick={() => onChange?.(star)}
            >
              {filled ? '★' : '☆'}
            </button>
          );
        })}
      </div>
    </div>
  );
}
