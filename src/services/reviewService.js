import api from './api';
import { getTodayISO } from '../utils/format';

function normalizeReview(item) {
  return {
    id: String(item.id ?? item._id ?? Date.now()),
    name: item.nama?.trim() || item.name?.trim() || 'Anonim',
    email: item.email?.trim() || '',
    rating: Number(item.rating ?? item.penilaian ?? 5),
    comment: item.isi_ulasan ?? item.comment ?? item.ulasan ?? '',
    createdAt: String(
      item.created_at ?? item.createdAt ?? item.tanggal ?? getTodayISO()
    ).slice(0, 10),
  };
}

/**
 * Mengambil daftar ulasan lengkap dengan ringkasan total & rata-rata rating dari GET /api/v1/reviews.
 * Mendukung filter opsional ?rating=1..5.
 * @param {{ rating?: number }} [filters]
 * @returns {Promise<{ reviews: Array, totalReviews: number, averageRating: number }>}
 */
export async function getReviewsWithStats({ rating } = {}) {
  const params = {};
  if (rating && Number(rating) >= 1 && Number(rating) <= 5) {
    params.rating = Number(rating);
  }

  const response = await api.get('/api/v1/reviews', { params });
  const root = response.data ?? {};
  const body = root.data ?? root;
  const rawList = Array.isArray(body)
    ? body
    : Array.isArray(body?.reviews)
      ? body.reviews
      : [];
  const reviews = rawList.map(normalizeReview);
  const totalReviews = Number(root.total_ulasan ?? reviews.length);
  const computedAvg =
    reviews.length > 0
      ? Number(
          (
            reviews.reduce((sum, item) => sum + item.rating, 0) /
            reviews.length
          ).toFixed(1)
        )
      : 0;
  const averageRating = Number(root.rata_rata_rating ?? computedAvg);

  return { reviews, totalReviews, averageRating };
}

/**
 * Mengambil seluruh daftar ulasan dari GET /api/v1/reviews.
 * @param {{ rating?: number }} [filters]
 */
export async function getReviews(filters = {}) {
  const { reviews } = await getReviewsWithStats(filters);
  return reviews;
}

/**
 * Mengirim ulasan pelanggan ke backend POST /api/v1/reviews.
 * Field sesuai backend: { nama, email, rating, isi_ulasan }.
 * @param {{ name?: string, email?: string, rating: number, comment: string }} payload
 */
export async function submitReview(payload) {
  const requestBody = {
    nama: payload.name && payload.name !== 'Anonim' ? payload.name.trim() : '',
    email: payload.email?.trim() || '',
    rating: Number(payload.rating),
    isi_ulasan: payload.comment.trim(),
  };

  const response = await api.post('/api/v1/reviews', requestBody);
  return response.data;
}
