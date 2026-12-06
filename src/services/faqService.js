import api from './api';
import { DUMMY_FAQ_ITEMS } from '../mocks/faq';

const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

function normalizeFaq(item) {
  return {
    id: item.id,
    question: item.pertanyaan ?? item.question ?? '',
    answer: item.jawaban ?? item.answer ?? '',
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
    return rawList.map(normalizeFaq);
  } catch (error) {
    if (USE_MOCK_FALLBACK && !error?.response) {
      return DUMMY_FAQ_ITEMS;
    }
    throw error;
  }
}
