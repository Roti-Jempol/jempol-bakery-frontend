import logoJempol from '../../assets/images/logo-jempol.png';
import styles from './Logo.module.css';

/**
 * Komponen logo Jempol Bakery berbentuk lingkaran.
 * Secara bawaan menampilkan logo asli (`logo-jempol.png`) dan tetap dapat diganti lewat prop `src`.
 */
export default function Logo({
  src = logoJempol,
  alt = 'Logo Jempol Bakery',
  size = 'md',
  variant = 'dashed',
  showText = false,
  textTheme = 'dark',
  compact = false,
}) {
  return (
    <div className={[styles.container, compact ? styles.compact : ''].filter(Boolean).join(' ')}>
      <div
        className={[
          styles.circle,
          styles[size] || styles.md,
          src ? styles.imageCircle : styles[variant] || styles.dashed,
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
