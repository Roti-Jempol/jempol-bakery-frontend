import styles from './Button.module.css';

/**
 * Tombol standar Jempol Bakery dengan proporsi modern, ramping, dan konsisten.
 * Varian: 'primary' (utama kuning madu), 'secondary' / 'outline' (sekunder), 'dark' (gelap), 'danger' (bahaya).
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  disabled = false,
  loading = false,
  className = '',
  ...props
}) {
  const normalizedVariant =
    variant === 'secondary' ? 'outline' : variant;

  const classes = [
    styles.button,
    styles[normalizedVariant] || styles.primary,
    styles[size] || styles.md,
    fullWidth ? styles.fullWidth : '',
    loading ? styles.loading : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={classes}
      {...props}
    >
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      <span>{children}</span>
    </button>
  );
}
