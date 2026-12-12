import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Select,
  Skeleton,
  StarRating,
  SummaryCard,
} from '../../components/ui';
import { getReviews } from '../../services/reviewService';
import { formatTanggal } from '../../utils/format';

const SORT_OPTIONS = [
  { value: 'terbaru', label: 'Urutkan: Terbaru' },
  { value: 'terlama', label: 'Urutkan: Terlama' },
  { value: 'rating-tinggi', label: 'Urutkan: Bintang Tertinggi' },
  { value: 'rating-rendah', label: 'Urutkan: Bintang Terendah' },
];

const STAR_LEVELS = [5, 4, 3, 2, 1];

/**
 * Halaman Daftar Ulasan Admin (/admin/ulasan) dengan filter dan urutan bintang.
 */
export default function ReviewsListPage() {
  const [reviews, setReviews] = useState([]);
  const [sortOrder, setSortOrder] = useState('terbaru');
  const [starFilter, setStarFilter] = useState('semua');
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

  const ratingStats = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    let totalRating = 0;

    reviews.forEach((item) => {
      const stars = Math.min(5, Math.max(1, Math.round(Number(item.rating) || 0)));
      counts[stars] += 1;
      totalRating += Number(item.rating) || 0;
    });

    const average = reviews.length > 0 ? totalRating / reviews.length : 0;
    return {
      counts,
      averageText:
        reviews.length > 0 ? `${average.toFixed(1).replace('.', ',')} / 5` : '0 / 5',
    };
  }, [reviews]);

  const displayedReviews = useMemo(() => {
    const filtered =
      starFilter === 'semua'
        ? reviews
        : reviews.filter(
            (item) => Math.round(Number(item.rating) || 0) === Number(starFilter)
          );

    const copy = [...filtered];
    copy.sort((a, b) => {
      if (sortOrder === 'terlama') {
        return a.createdAt.localeCompare(b.createdAt);
      }
      if (sortOrder === 'rating-tinggi') {
        const diff = (Number(b.rating) || 0) - (Number(a.rating) || 0);
        return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt);
      }
      if (sortOrder === 'rating-rendah') {
        const diff = (Number(a.rating) || 0) - (Number(b.rating) || 0);
        return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
    return copy;
  }, [reviews, sortOrder, starFilter]);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-stretch justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[38px]">
            Daftar Ulasan
          </h1>
          <p className="mt-1 text-brown-medium">Hanya terlihat admin.</p>
        </div>

        <div className="w-full min-w-0 sm:w-[245px]">
          <Select
            aria-label="Urutkan daftar ulasan"
            compact
            value={sortOrder}
            options={SORT_OPTIONS}
            onChange={(e) => setSortOrder(e.target.value)}
          />
        </div>
      </header>

      {!isLoading && !error && reviews.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3 sm:max-w-[460px] sm:gap-4">
            <SummaryCard label="Rata-rata bintang" value={ratingStats.averageText} />
            <SummaryCard label="Total ulasan" value={reviews.length} />
          </div>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Filter ulasan berdasarkan bintang"
          >
            <Chip
              active={starFilter === 'semua'}
              onClick={() => setStarFilter('semua')}
            >
              Semua ({reviews.length})
            </Chip>
            {STAR_LEVELS.map((star) => (
              <Chip
                key={star}
                active={starFilter === star}
                onClick={() => setStarFilter(star)}
              >
                {star} Bintang ({ratingStats.counts[star]})
              </Chip>
            ))}
          </div>
        </div>
      )}

      {isLoading && (
        <div className="flex flex-col gap-4" role="status" aria-busy="true">
          <span className="sr-only">Memuat ulasan masuk...</span>
          {Array.from({ length: 3 }).map((_, idx) => (
            <Card key={idx} padding="md" className="flex flex-col gap-3 p-4 sm:p-6">
              <div className="flex flex-col items-start justify-between gap-3 md:flex-row">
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

      {!isLoading && !error && reviews.length === 0 && (
        <EmptyState
          badge="0"
          title="Belum ada ulasan masuk"
          description="Ulasan pelanggan yang dikirim lewat halaman Beri Ulasan akan muncul di sini."
        />
      )}

      {!isLoading && !error && reviews.length > 0 && displayedReviews.length === 0 && (
        <EmptyState
          badge="0"
          title={`Belum ada ulasan ${starFilter} bintang`}
          description="Pilih filter bintang lain atau tampilkan semua ulasan."
          action={
            <Button variant="outline" onClick={() => setStarFilter('semua')}>
              Tampilkan Semua Ulasan
            </Button>
          }
        />
      )}

      {!isLoading && !error && displayedReviews.length > 0 && (
        <div className="flex flex-col gap-4">
          {displayedReviews.map((review) => (
            <Card key={review.id} padding="md" className="flex flex-col gap-3 p-4 sm:p-6">
              <div className="flex flex-col items-start justify-between gap-2.5 sm:gap-4 md:flex-row">
                <div className="min-w-0">
                  <h2 className="break-words text-[17.5px] font-extrabold sm:text-[19px]">
                    {review.name || 'Anonim'}
                  </h2>
                  <p className="break-all text-[14px] text-brown-medium sm:break-normal sm:text-[15px]">
                    {review.email || 'Email tidak diisi'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 md:flex-nowrap md:gap-4">
                  <StarRating value={review.rating} readOnly size="sm" />
                  <span className="whitespace-nowrap text-[13.5px] font-bold text-brown-medium sm:text-[15px]">
                    {formatTanggal(review.createdAt, { shortMonth: true })}
                  </span>
                </div>
              </div>

              <p className="break-words text-[15px] leading-[1.6] text-brown-dark sm:text-[16px]">
                {review.comment}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
