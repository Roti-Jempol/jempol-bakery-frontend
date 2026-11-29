import { useId } from 'react';
import styles from './FormField.module.css';

/**
 * Kolom input teks panjang (textarea) dengan label terhubung, teks bantu, dan error.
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
    <div className={[styles.field, className].filter(Boolean).join(' ')}>
      {label && (
        <label htmlFor={textareaId} className={styles.label}>
          {label}
          {required && (
            <span className={styles.required} aria-hidden="true">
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
        className={[
          styles.control,
          styles.textarea,
          error ? styles.controlError : '',
        ]
          .filter(Boolean)
          .join(' ')}
        {...props}
      />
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
