import styles from './Button.module.css';

/**
 * Tombol utama Jempol Bakery berbentuk pil dengan tinggi minimal 48px.
 * Varian: 'primary' (kuning madu), 'dark' (cokelat tua), 'outline', 'danger' (bahaya).
 */
export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  type = 'button',
  disabled = false,
  className = '',
  ...props
}) {
  const classes = [
    styles.button,
    styles[variant] || styles.primary,
    styles[size] || styles.md,
    fullWidth ? styles.fullWidth : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      disabled={disabled}
      className={classes}
      {...props}
    >
      {children}
    </button>
  );
}
