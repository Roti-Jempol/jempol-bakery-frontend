import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  EmptyState,
  Select,
  StarRating,
} from '../../components/ui';
import { getReviews } from '../../services/reviewService';
import { formatTanggal } from '../../utils/format';
import styles from './ReviewsListPage.module.css';

const SORT_OPTIONS = [
  { value: 'terbaru', label: 'Urutkan: terbaru' },
  { value: 'terlama', label: 'Urutkan: terlama' },
];

/**
 * Halaman Daftar Ulasan Admin (/admin/ulasan) sesuai acuan 11-daftar-ulasan.
 */
export default function ReviewsListPage() {
  const [reviews, setReviews] = useState([]);
  const [sortOrder, setSortOrder] = useState('terbaru');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReviews = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const list = await getReviews();
      setReviews(list);
    } catch (err) {
      setError(
        err?.friendlyMessage || 'Gagal memuat daftar ulasan. Silakan coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReviews();
  }, [loadReviews]);

  const sortedReviews = useMemo(() => {
    const copy = [...reviews];
    copy.sort((a, b) => {
      if (sortOrder === 'terlama') {
        return a.createdAt.localeCompare(b.createdAt);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
    return copy;
  }, [reviews, sortOrder]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Daftar Ulasan</h1>
          <p className={styles.subtitle}>Hanya terlihat admin.</p>
        </div>

        <div className={styles.sortBox}>
          <Select
            aria-label="Urutkan daftar ulasan"
            compact
            value={sortOrder}
            options={SORT_OPTIONS}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>
      </header>

      {isLoading && (
        <Card padding="lg">
          <p className={styles.stateText}>Memuat ulasan masuk...</p>
        </Card>
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat ulasan"
          description={error}
          action={
            <Button variant="primary" onClick={loadReviews}>
              Coba Lagi
            </Button>
          }
        />
      )}

      {!isLoading && !error && sortedReviews.length === 0 && (
        <EmptyState
          badge="0"
          title="Belum ada ulasan masuk"
          description="Ulasan pelanggan yang dikirim lewat halaman Beri Ulasan akan muncul di sini."
        />
      )}

      {!isLoading && !error && sortedReviews.length > 0 && (
        <div className={styles.list}>
          {sortedReviews.map((review) => (
            <Card key={review.id} padding="md" className={styles.reviewCard}>
              <div className={styles.cardTop}>
                <div>
                  <h2 className={styles.reviewerName}>
                    {review.name || 'Anonim'}
                  </h2>
                  <p className={styles.reviewerEmail}>
                    {review.email || 'Email tidak diisi'}
                  </p>
                </div>

                <div className={styles.metaRight}>
                  <span className={styles.reviewDate}>
                    {formatTanggal(review.createdAt, { shortMonth: true })}
                  </span>
                  <StarRating value={review.rating} readOnly size="sm" />
                </div>
              </div>

              <p className={styles.comment}>{review.comment}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
