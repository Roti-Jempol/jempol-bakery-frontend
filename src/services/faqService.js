import api from './api';

function normalizeFaq(item, index = 0) {
  return {
    id: item.id,
    question: item.pertanyaan ?? item.question ?? '',
    answer: item.jawaban ?? item.answer ?? '',
    order: Number(item.urutan ?? item.order ?? index + 1),
  };
}

const GENERAL_CUSTOMER_FAQS = [
  {
    id: 'general-lokasi-jam',
    question: 'Di mana lokasi cabang, outlet, dan jam bukanya?',
    answer: [
      'Jempol Bakery hadir di 5 titik di Samarinda:',
      '',
      '* **Cabang 1 (09.00 – 21.00 WITA):** Jln. Gunung Lingai, dekat Kantor Kelurahan Gn. Lingai',
      '* **Cabang 2 (06.30 – 21.00 WITA):** Jln. Mas Penghulu, arah Masjid Tua Mangkupalas',
      "* **Mobil Jempol (07.00 – 09.00 WITA):** Samping kiri Masjid Al Ma'ruf Vorvoo, depan Mall Lembuswana",
      '* **Outlet Jempol (11.00 – 20.00 WITA):** Jln. Wijaya Kusuma, area Warkop Ngopiboss',
      '* **Lapak Jempol (06.30 – 08.30 WITA):** Jln. Wijaya Kusuma, area Warkop Ngopiboss',
    ].join('\n'),
  },
  {
    id: 'general-harga-varian',
    question: 'Berapa harga roti dan apa saja pilihan rasanya?',
    answer: [
      'Harga roti mulai dari **Rp5.000** dengan pilihan rasa:',
      '',
      '* **Roti Manis:** cokelat, keju, susu, kelapa, kopi, pisang, dan donat gula',
      '* **Roti Asin:** abon sapi dan sosis',
      '',
      'Daftar harga lengkap dan foto menu dapat dilihat di halaman Katalog.',
    ].join('\n'),
  },
  {
    id: 'general-halal-fresh',
    question: 'Apakah roti Jempol Bakery halal dan dibuat segar setiap hari?',
    answer:
      'Ya, Jempol Bakery sudah bersertifikat halal. Seluruh adonan dan isian dibuat sendiri di dapur rumahan kami sejak 2019 dan dipanggang hangat setiap hari.',
  },
  {
    id: 'general-pesan-online',
    question: 'Apakah bisa pesan langsung atau lewat WhatsApp?',
    answer: [
      'Bisa. Kamu bisa datang langsung ke cabang, lapak pagi, atau mobil keliling, maupun menghubungi kami untuk tanya stok dan pemesanan:',
      '',
      '* **WhatsApp:** 082323625549',
      '* **Instagram:** @jempolbakery.smd',
    ].join('\n'),
  },
];

function normalizeQuestionKey(text) {
  return String(text || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/**
 * Mengambil daftar pertanyaan FAQ dari GET /api/v1/faq, menghapus duplikat,
 * lalu melengkapinya dengan pertanyaan umum pelanggan agar informatif.
 */
export async function getFaqs() {
  const response = await api.get('/api/v1/faq');
  const body = response.data?.data ?? response.data;
  const rawList = Array.isArray(body)
    ? body
    : Array.isArray(body?.faqs)
      ? body.faqs
      : [];

  const seenQuestions = new Set();
  const apiFaqs = rawList
    .map((item, idx) => normalizeFaq(item, idx))
    .sort((a, b) => a.order - b.order)
    .filter((item) => {
      const key = normalizeQuestionKey(item.question);
      if (!key || seenQuestions.has(key)) return false;
      seenQuestions.add(key);
      return true;
    });

  const extraFaqs = GENERAL_CUSTOMER_FAQS.filter((item) => {
    const key = normalizeQuestionKey(item.question);
    if (seenQuestions.has(key)) return false;
    seenQuestions.add(key);
    return true;
  });

  return [...apiFaqs, ...extraFaqs];
}
