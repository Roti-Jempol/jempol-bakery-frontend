import api from '../../services/api';
import { CHAT_ERROR_FALLBACK, getDummyChatReply } from '../../mocks/chat';

const FORCE_MOCK_CHAT = import.meta.env.VITE_USE_MOCK_CHAT === 'true';
const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mengirim pesan ke chatbot melalui backend POST /api/v1/chat dengan body { pesan }.
 * Frontend tidak pernah memanggil layanan AI eksternal secara langsung.
 * @param {string} message
 * @returns {Promise<{ reply: string, recommendations: Array }>}
 */
export async function sendChatMessage(message) {
  if (FORCE_MOCK_CHAT) {
    await delay(1000);
    return getDummyChatReply(message);
  }

  try {
    const response = await api.post('/api/v1/chat', { pesan: message });
    const data = response.data?.data ?? response.data ?? {};
    return {
      reply: data.jawaban ?? data.reply ?? data.message ?? CHAT_ERROR_FALLBACK,
      recommendations: Array.isArray(data.recommendations)
        ? data.recommendations
        : [],
    };
  } catch (error) {
    if (USE_MOCK_FALLBACK && !error?.response) {
      await delay(1000);
      return getDummyChatReply(message);
    }
    throw new Error(CHAT_ERROR_FALLBACK);
  }
}
