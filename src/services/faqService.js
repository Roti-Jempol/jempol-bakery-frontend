import api from './api';
import { DUMMY_FAQ_ITEMS } from '../mocks/faq';

const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

function normalizeFaq(item, index = 0) {
  return {
    id: item.id,
    question: item.pertanyaan ?? item.question ?? '',
    answer: item.jawaban ?? item.answer ?? '',
    order: Number(item.urutan ?? item.order ?? index + 1),
  };
}

/**
 * Mengambil daftar pertanyaan FAQ dari GET /api/v1/faq dengan cadangan mock.
 */
export async function getFaqs() {
  try {
    const response = await api.get('/api/v1/faq');
    const body = response.data?.data ?? response.data;
    const rawList = Array.isArray(body)
      ? body
      : Array.isArray(body?.faqs)
        ? body.faqs
        : [];
    if (rawList.length === 0 && USE_MOCK_FALLBACK) {
      return DUMMY_FAQ_ITEMS;
    }
    return rawList
      .map((item, idx) => normalizeFaq(item, idx))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    if (USE_MOCK_FALLBACK && !error?.response) {
      return DUMMY_FAQ_ITEMS;
    }
    throw error;
  }
}
