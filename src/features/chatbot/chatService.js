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
 * @returns {Promise<{ reply: string, intent: string | null, kontakPengaman: object | null, recommendations: Array }>}
 */
export async function sendChatMessage(message) {
  if (FORCE_MOCK_CHAT) {
    await delay(1000);
    return {
      intent: null,
      kontakPengaman: null,
      ...getDummyChatReply(message),
    };
  }

  try {
    const response = await api.post('/api/v1/chat', { pesan: message });
    const data = response.data?.data ?? response.data ?? {};
    return {
      reply: data.jawaban ?? data.reply ?? data.message ?? CHAT_ERROR_FALLBACK,
      intent: data.intent ?? null,
      kontakPengaman: data.kontak_pengaman ?? null,
      recommendations: Array.isArray(data.recommendations)
        ? data.recommendations
        : [],
    };
  } catch (error) {
    if (USE_MOCK_FALLBACK && !error?.response) {
      await delay(1000);
      return {
        intent: null,
        kontakPengaman: null,
        ...getDummyChatReply(message),
      };
    }

    const status = error?.response?.status;
    if ((status === 400 || status === 429) && error?.friendlyMessage) {
      throw new Error(error.friendlyMessage);
    }
    throw new Error(CHAT_ERROR_FALLBACK);
  }
}

/**
 * Mengambil riwayat percakapan chatbot khusus admin melalui GET /api/v1/chat/history?limit=.
 * @param {{ limit?: number }} [options]
 */
export async function getChatHistory({ limit = 50 } = {}) {
  try {
    const response = await api.get('/api/v1/chat/history', {
      params: { limit },
    });
    const body = response.data?.data ?? response.data ?? {};
    const rawList = Array.isArray(body)
      ? body
      : Array.isArray(body?.history)
        ? body.history
        : [];
    return rawList.map((item) => ({
      id: String(item.id ?? item._id ?? Date.now()),
      userMessage: item.pesan_pengguna ?? item.pesan ?? '',
      intent: item.intent ?? 'lainnya',
      botReply: item.respons_ai ?? item.jawaban ?? '',
      createdAt: item.created_at ?? item.createdAt ?? '',
    }));
  } catch (error) {
    if (USE_MOCK_FALLBACK && !error?.response) {
      return [];
    }
    throw error;
  }
}
