import Card from './Card';
import styles from './SummaryCard.module.css';

/**
 * Kartu ringkasan metrik tunggal (label + nilai besar) untuk Dashboard dan Rekap.
 */
export default function SummaryCard({ label, value, className = '' }) {
  return (
    <Card padding="md" className={[styles.card, className].filter(Boolean).join(' ')}>
      <span className={styles.label}>{label}</span>
      <strong className={styles.value}>{value}</strong>
    </Card>
  );
}
