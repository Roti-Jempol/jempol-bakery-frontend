import api from './api';
import { CHAT_ERROR_FALLBACK, getDummyChatReply } from '../mocks/chat';

const USE_MOCK_CHAT = import.meta.env.VITE_USE_MOCK_CHAT !== 'false';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mengirim pesan ke chatbot melalui backend POST /api/v1/chat dengan body { message }.
 * Frontend tidak pernah memanggil layanan AI eksternal secara langsung.
 * @param {string} message
 * @returns {Promise<{ reply: string, recommendations: Array }>}
 */
export async function sendChatMessage(message) {
  if (USE_MOCK_CHAT) {
    await delay(1000);
    return getDummyChatReply(message);
  }

  try {
    const response = await api.post('/api/v1/chat', { message });
    const data = response.data?.data ?? response.data ?? {};
    return {
      reply: data.reply ?? data.message ?? CHAT_ERROR_FALLBACK,
      recommendations: Array.isArray(data.recommendations) ? data.recommendations : [],
    };
  } catch {
    throw new Error(CHAT_ERROR_FALLBACK);
  }
}
