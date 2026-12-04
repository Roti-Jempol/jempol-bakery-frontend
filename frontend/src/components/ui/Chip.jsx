import styles from './Chip.module.css';

/**
 * Tombol filter kategori berbentuk pil dengan status aktif atau tidak aktif.
 */
export default function Chip({
  children,
  active = false,
  onClick,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      aria-pressed={active}
      onClick={onClick}
      className={[
        styles.chip,
        active ? styles.active : styles.inactive,
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      {children}
    </button>
  );
}
