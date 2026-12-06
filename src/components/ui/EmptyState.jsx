import Card from './Card';
import styles from './EmptyState.module.css';

/**
 * Tampilan keadaan kosong sesuai desain (lingkaran kuning + judul tebal + pesan bantu).
 */
export default function EmptyState({
  badge = '0',
  title = 'Belum ada data',
  description = '',
  action = null,
  inCard = true,
}) {
  const content = (
    <div className={styles.wrapper}>
      <div className={styles.circle} aria-hidden="true">
        {badge}
      </div>
      <h3 className={styles.title}>{title}</h3>
      {description && <p className={styles.description}>{description}</p>}
      {action && <div className={styles.action}>{action}</div>}
    </div>
  );

  if (!inCard) return content;

  return <Card padding="lg">{content}</Card>;
}
