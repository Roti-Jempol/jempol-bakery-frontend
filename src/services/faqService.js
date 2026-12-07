import api from './api';

function normalizeFaq(item, index = 0) {
  return {
    id: item.id,
    question: item.pertanyaan ?? item.question ?? '',
    answer: item.jawaban ?? item.answer ?? '',
    order: Number(item.urutan ?? item.order ?? index + 1),
  };
}

/**
 * Mengambil daftar pertanyaan FAQ dari GET /api/v1/faq.
 */
export async function getFaqs() {
  const response = await api.get('/api/v1/faq');
  const body = response.data?.data ?? response.data;
  const rawList = Array.isArray(body)
    ? body
    : Array.isArray(body?.faqs)
      ? body.faqs
      : [];
  return rawList
    .map((item, idx) => normalizeFaq(item, idx))
    .sort((a, b) => a.order - b.order);
}
