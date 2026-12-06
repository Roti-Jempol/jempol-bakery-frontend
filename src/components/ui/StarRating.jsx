import { useState, useId } from 'react';
import styles from './StarRating.module.css';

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

  return (
    <div className={styles.wrapper}>
      {label && (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      )}
      <div
        role={readOnly ? 'img' : 'radiogroup'}
        aria-labelledby={label ? labelId : undefined}
        aria-label={readOnly ? `Penilaian ${value} dari 5 bintang` : undefined}
        className={[styles.stars, styles[size] || styles.md].join(' ')}
        onMouseLeave={() => !readOnly && setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= activeValue;
          if (readOnly) {
            return (
              <span
                key={star}
                className={[styles.starStatic, filled ? styles.filled : styles.empty].join(' ')}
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
              className={[styles.starBtn, filled ? styles.filled : styles.empty].join(' ')}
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
