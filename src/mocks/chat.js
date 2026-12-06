// DUMMY: Logika jawaban mock untuk Asisten Jempol selama backend POST /api/v1/chat belum terhubung.
import { DUMMY_PRODUCTS } from './products';

export const CHAT_ERROR_FALLBACK =
  'Maaf, Asisten Jempol sedang mengalami gangguan. Kamu tetap bisa bertanya atau memesan lewat Instagram @jempolbakery.smd atau WhatsApp 082323625549.';

export function getDummyChatReply(rawMessage) {
  const text = rawMessage.toLowerCase();

  if (text.includes('gagal') || text.includes('simulasi error')) {
    throw new Error('Simulasi gangguan koneksi chat.');
  }

  if (
    text.includes('matematika') ||
    text.includes('politik') ||
    text.includes('coding') ||
    text.includes('pr ')
  ) {
    return {
      reply:
        'Maaf, saya hanya bisa membantu pertanyaan seputar roti dan toko Jempol Bakery di Samarinda. Mau cari rekomendasi roti manis atau gurih?',
      recommendations: [],
    };
  }

  if (text.includes('cokelat') || text.includes('manis') || text.includes('rekomendasi')) {
    const cokelat = DUMMY_PRODUCTS.find((p) => p.id === 'roti-cokelat');
    const keju = DUMMY_PRODUCTS.find((p) => p.id === 'roti-keju');
    return {
      reply:
        'Tentu! Coba Roti Cokelat kami. Rotinya lembut dengan isian cokelat yang pas untuk teman minum teh, atau Roti Keju Rp9.000 yang juga disukai keluarga.',
      recommendations: [cokelat, keju].filter(Boolean),
    };
  }

  if (text.includes('gurih') || text.includes('abon') || text.includes('sosis')) {
    const abon = DUMMY_PRODUCTS.find((p) => p.id === 'roti-abon');
    const sosis = DUMMY_PRODUCTS.find((p) => p.id === 'roti-sosis');
    return {
      reply:
        'Untuk pilihan gurih, kami punya Roti Abon Rp10.000 dan Roti Sosis Rp9.000 yang cocok untuk camilan sore.',
      recommendations: [abon, sosis].filter(Boolean),
    };
  }

  if (text.includes('buka') || text.includes('jam') || text.includes('lokasi') || text.includes('alamat')) {
    return {
      reply:
        'Jempol Bakery berlokasi di Samarinda, Kalimantan Timur. Untuk info jam buka dan pesanan harian, hubungi Instagram @jempolbakery.smd atau WhatsApp 082323625549.',
      recommendations: [],
    };
  }

  return {
    reply:
      'Terima kasih sudah bertanya! Kami menyediakan Roti Manis, Roti Gurih, dan Roti Tawar mulai Rp6.000. Sebutkan rasa favorit atau budgetmu agar saya bantu pilihkan.',
    recommendations: [],
  };
}
