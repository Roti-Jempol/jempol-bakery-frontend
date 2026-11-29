import { useId } from 'react';
import styles from './SegmentedControl.module.css';

const DEFAULT_CHANNELS = [
  { value: 'toko', label: 'Toko' },
  { value: 'mobil', label: 'Mobil' },
  { value: 'online', label: 'Online' },
];

/**
 * Kontrol pilihan jalur penjualan 3 opsi (Toko, Mobil, Online) atau daftar opsi khusus.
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
    <div className={[styles.wrapper, className].filter(Boolean).join(' ')}>
      {label && (
        <span id={groupId} className={styles.label}>
          {label}
        </span>
      )}
      <div
        role="radiogroup"
        aria-labelledby={label ? groupId : undefined}
        className={styles.group}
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
              className={[
                styles.option,
                isActive ? styles.active : styles.inactive,
              ].join(' ')}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
