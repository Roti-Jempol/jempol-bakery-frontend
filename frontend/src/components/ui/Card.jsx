import styles from './Card.module.css';

/**
 * Kartu konten dengan sudut membulat 24px, border 2px, dan bayangan bawah 6px.
 * Varian: 'default', 'highlight' (kuning pucat), 'dark' (cokelat tua), 'honey' (kuning madu).
 */
export default function Card({
  children,
  variant = 'default',
  padding = 'md',
  className = '',
  ...props
}) {
  const classes = [
    styles.card,
    styles[variant] || styles.default,
    styles[`pad-${padding}`] || styles['pad-md'],
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
