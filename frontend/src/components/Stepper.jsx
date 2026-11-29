import styles from './Stepper.module.css';

/**
 * Pengatur jumlah (- 0 +) untuk pencatatan item roti dengan tombol bulat besar.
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
    <div className={styles.stepper} role="group" aria-label={`Atur ${itemLabel}`}>
      <button
        type="button"
        className={styles.circleBtn}
        onClick={handleDecrement}
        disabled={disabled || numericValue <= min}
        aria-label={`Kurangi ${itemLabel}`}
      >
        −
      </button>
      <span className={styles.value} aria-live="polite">
        {numericValue}
      </span>
      <button
        type="button"
        className={styles.circleBtn}
        onClick={handleIncrement}
        disabled={disabled || numericValue >= max}
        aria-label={`Tambah ${itemLabel}`}
      >
        +
      </button>
    </div>
  );
}
