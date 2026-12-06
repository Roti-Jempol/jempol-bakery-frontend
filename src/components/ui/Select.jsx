import { useId } from 'react';
import styles from './FormField.module.css';

/**
 * Kolom pilihan dropdown dengan label terhubung, teks bantu, dan pesan error.
 */
export default function Select({
  label,
  options = [],
  placeholder = '',
  error = '',
  helper = '',
  compact = false,
  id,
  className = '',
  required = false,
  ...props
}) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const helperId = helper ? `${selectId}-helper` : undefined;
  const errorId = error ? `${selectId}-error` : undefined;
  const describedBy = [errorId, helperId].filter(Boolean).join(' ') || undefined;

  return (
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={selectId} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}
      <select
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        className={[
          styles.control,
          styles.select,
          compact ? styles.controlCompact : '',
          error ? styles.controlError : '',
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => {
          const item =
            typeof opt === 'string' ? { value: opt, label: opt } : opt;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
      {error && (
        <p id={errorId} className={styles.errorText} role="alert">
          {error}
        </p>
      )}
      {!error && helper && (
        <p id={helperId} className={styles.helperText}>
          {helper}
        </p>
      )}
    </div>
  );
}
