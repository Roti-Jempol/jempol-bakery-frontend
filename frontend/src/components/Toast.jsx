import { useEffect } from 'react';
import styles from './Toast.module.css';

const TYPE_ICONS = {
  success: '✓',
  error: '!',
  info: 'i',
};

/**
 * Notifikasi singkat (Toast) untuk memberi kabar sukses, error, atau informasi.
 */
export default function Toast({
  isVisible = false,
  type = 'success',
  message = '',
  onClose,
  duration = 4000,
  inline = false,
}) {
  useEffect(() => {
    if (!isVisible || inline || !duration || !onClose) return undefined;
    const timer = setTimeout(() => onClose(), duration);
    return () => clearTimeout(timer);
  }, [isVisible, inline, duration, onClose]);

  if (!isVisible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className={[
        styles.toast,
        styles[type] || styles.info,
        inline ? styles.inline : styles.floating,
      ].join(' ')}
    >
      <span className={styles.badge} aria-hidden="true">
        {TYPE_ICONS[type] || TYPE_ICONS.info}
      </span>
      <span className={styles.message}>{message}</span>
      {onClose && (
        <button
          type="button"
          className={styles.closeBtn}
          onClick={onClose}
          aria-label="Tutup notifikasi"
        >
          ×
        </button>
      )}
    </div>
  );
}
