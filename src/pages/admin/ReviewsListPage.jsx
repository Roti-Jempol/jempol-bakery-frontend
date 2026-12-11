import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  EmptyState,
  Select,
  Skeleton,
  StarRating,
} from '../../components/ui';
import { getReviews } from '../../services/reviewService';
import { formatTanggal } from '../../utils/format';

const SORT_OPTIONS = [
  { value: 'terbaru', label: 'Urutkan: terbaru' },
  { value: 'terlama', label: 'Urutkan: terlama' },
];

/**
 * Halaman Daftar Ulasan Admin (/admin/ulasan).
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
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-start">
        <div>
          <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[38px]">
            Daftar Ulasan
          </h1>
          <p className="mt-1 text-brown-medium">Hanya terlihat admin.</p>
        </div>

        <div className="w-full max-w-[220px] min-w-0 md:w-[176px] md:min-w-[165px]">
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
        <div className="flex flex-col gap-4" role="status" aria-busy="true">
          <span className="sr-only">Memuat ulasan masuk...</span>
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} padding="md" className="flex flex-col gap-3">
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-5 w-36" />
                  <Skeleton className="h-4 w-48" />
                </div>
                <div className="flex items-center gap-4">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            </Card>
          ))}
        </div>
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
        <div className="flex flex-col gap-4">
          {sortedReviews.map((review) => (
            <Card key={review.id} padding="md" className="flex flex-col gap-3">
              <div className="flex flex-col items-start justify-between gap-4 md:flex-row">
                <div className="min-w-0">
                  <h2 className="break-words text-[19px] font-extrabold">
                    {review.name || 'Anonim'}
                  </h2>
                  <p className="break-all text-[15px] text-brown-medium sm:break-normal">
                    {review.email || 'Email tidak diisi'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 md:flex-nowrap md:gap-4">
                  <span className="whitespace-nowrap text-[15px] font-bold text-brown-medium">
                    {formatTanggal(review.createdAt, { shortMonth: true })}
                  </span>
                  <StarRating value={review.rating} readOnly size="sm" />
                </div>
              </div>

              <p className="break-words text-brown-dark">{review.comment}</p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
