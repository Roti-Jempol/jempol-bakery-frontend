import api from '../../services/api';

const CHAT_ERROR_FALLBACK =
  'Maaf, Asisten Jempol sedang mengalami gangguan. Kamu tetap bisa bertanya atau memesan lewat Instagram @jempolbakery.smd atau WhatsApp 082323625549.';

/**
 * Mengirim pesan ke chatbot melalui backend POST /api/v1/chat dengan body { pesan }.
 * Frontend tidak pernah memanggil layanan AI eksternal secara langsung.
 * @param {string} message
 * @returns {Promise<{ reply: string, intent: string | null, kontakPengaman: object | null, recommendations: Array }>}
 */
export async function sendChatMessage(message) {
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
}
