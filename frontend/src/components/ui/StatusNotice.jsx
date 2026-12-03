import styles from './StatusNotice.module.css';

/**
 * Tampilan status terpusat dengan lingkaran kuning besar (dipakai oleh halaman 404 dan Akses Ditolak).
 */
export default function StatusNotice({
  badge,
  title,
  description,
  actions,
}) {
  return (
    <section className={styles.wrapper} aria-labelledby="status-title">
      <div className={styles.circle} aria-hidden="true">
        {badge}
      </div>
      <h1 id="status-title" className={styles.title}>
        {title}
      </h1>
      <p className={styles.description}>{description}</p>
      {actions && <div className={styles.actions}>{actions}</div>}
    </section>
  );
}
