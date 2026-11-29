import styles from './LogoPlaceholder.module.css';

/**
 * Placeholder logo berbentuk lingkaran bertuliskan "LOGO JEMPOL".
 * Mudah diganti gambar asli dengan mengirimkan prop `src`.
 */
export default function LogoPlaceholder({
  src = '',
  alt = 'Logo Jempol Bakery',
  size = 'md',
  variant = 'dashed',
  showText = false,
  textTheme = 'dark',
}) {
  return (
    <div className={styles.container}>
      <div
        className={[
          styles.circle,
          styles[size] || styles.md,
          styles[variant] || styles.dashed,
        ].join(' ')}
      >
        {src ? (
          <img src={src} alt={alt} className={styles.image} />
        ) : (
          <span className={styles.placeholderText}>LOGO JEMPOL</span>
        )}
      </div>
      {showText && (
        <div
          className={[
            styles.brandMeta,
            textTheme === 'light' ? styles.textLight : styles.textDark,
          ].join(' ')}
        >
          <span className={styles.brandName}>Jempol Bakery</span>
          <span className={styles.brandSub}>ROTI RUMAHAN · SAMARINDA</span>
        </div>
      )}
    </div>
  );
}
