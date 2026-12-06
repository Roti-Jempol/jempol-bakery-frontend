import api from './api';
import { createInitialDummyTransactions } from '../mocks/transactions';
import { getProducts } from '../features/products/productService';

const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

// Penyimpanan sementara transaksi di memori (bukan localStorage)
let mockTransactionStore = createInitialDummyTransactions();

function shouldUseMockFallback(error) {
  return USE_MOCK_FALLBACK && !error?.response;
}

function capitalizeChannel(jalur = '') {
  const lower = String(jalur).toLowerCase();
  if (lower === 'toko') return 'Toko';
  if (lower === 'mobil') return 'Mobil';
  if (lower === 'online') return 'Online';
  return jalur || 'Toko';
}

function formatTimeLabel(waktu, createdAt) {
  if (typeof waktu === 'string' && waktu.length >= 5) {
    return waktu.slice(0, 5).replace(':', '.');
  }
  if (createdAt) {
    const d = new Date(createdAt);
    if (!Number.isNaN(d.getTime())) {
      return `${String(d.getHours()).padStart(2, '0')}.${String(
        d.getMinutes()
      ).padStart(2, '0')}`;
    }
  }
  return '00.00';
}

function summarizeItemText(items = []) {
  if (!items.length) return '-';
  return items.map((item) => `${item.jumlah} ${item.nama}`).join(', ');
}

function countItemsQty(items = []) {
  return items.reduce((sum, item) => sum + Number(item.jumlah || 0), 0);
}

function normalizeTransaction(trx) {
  const rawDetails = Array.isArray(trx.detail_transaksi)
    ? trx.detail_transaksi
    : Array.isArray(trx.items)
      ? trx.items
      : [];

  const items = rawDetails.map((item) => ({
    produk_id: String(
      item.produk_id ?? item.produk?.id ?? item.productId ?? item.id ?? ''
    ),
    nama:
      item.produk?.nama ??
      item.nama_produk ??
      item.nama ??
      item.name ??
      'Roti',
    kategori:
      item.produk?.kategori ?? item.kategori ?? item.category ?? 'Roti Manis',
    harga: Number(item.harga_satuan ?? item.harga ?? item.price ?? 0),
    jumlah: Number(item.jumlah ?? item.qty ?? item.quantity ?? 0),
  }));

  return {
    id: String(trx.id ?? trx._id ?? Date.now()),
    tanggal: String(trx.tanggal ?? trx.date ?? '').slice(0, 10),
    jam: trx.jam ?? formatTimeLabel(trx.waktu, trx.created_at),
    jalur: capitalizeChannel(trx.jalur ?? trx.channel),
    items,
    itemSummary: trx.itemSummary ?? summarizeItemText(items),
    total: Number(trx.total_nominal ?? trx.total ?? 0),
  };
}

function aggregateTransactions(list) {
  return list.reduce(
    (acc, trx) => {
      acc.pendapatan += Number(trx.total || 0);
      acc.jumlahTransaksi += 1;
      acc.rotiTerjual += countItemsQty(trx.items);
      return acc;
    },
    { pendapatan: 0, jumlahTransaksi: 0, rotiTerjual: 0 }
  );
}

function triggerFileDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function createSummaryPdfBlob(titleText) {
  const safeText = String(titleText).replace(/[()\\]/g, '');
  const streamContent = `BT /F1 14 Tf 50 750 Td (${safeText}) Tj ET`;
  const pdfString = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length ${streamContent.length} >> stream
${streamContent}
endstream endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000241 00000 n 
0000000340 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
410
%%EOF`;
  return new Blob([pdfString], { type: 'application/pdf' });
}

function normalizeJalurParam(jalur) {
  const lower = String(jalur || '').trim().toLowerCase();
  if (!lower || lower === 'all' || lower === 'semua') return 'all';
  if (['toko', 'mobil', 'online'].includes(lower)) return lower;
  return 'all';
}

/**
 * Mencatat transaksi baru ke POST /api/v1/transactions dengan body { jalur, items: [{ produk_id, jumlah }], tanggal? }.
 * Backend mensyaratkan jalur lowercase ('toko' | 'mobil' | 'online').
 */
export async function createTransaction({ tanggal, jalur, items }) {
  const payload = {
    jalur: String(jalur).toLowerCase(),
    items: items.map((item) => ({
      produk_id: item.produk_id,
      jumlah: Number(item.jumlah),
    })),
    ...(tanggal ? { tanggal } : {}),
  };

  try {
    const response = await api.post('/api/v1/transactions', payload);
    const body = response.data?.data ?? response.data;
    const rawTrx = body?.transaction ?? body;
    return normalizeTransaction(rawTrx);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const { products } = await getProducts();
      const productMap = new Map(products.map((p) => [String(p.id), p]));

      const detailedItems = payload.items.map((item) => {
        const prod = productMap.get(String(item.produk_id));
        return {
          produk_id: item.produk_id,
          nama: prod?.name || 'Roti',
          kategori: prod?.category || 'Roti Manis',
          harga: Number(prod?.price || 0),
          jumlah: item.jumlah,
        };
      });

      const total = detailedItems.reduce(
        (sum, item) => sum + item.harga * item.jumlah,
        0
      );

      const now = new Date();
      const jam = `${String(now.getHours()).padStart(2, '0')}.${String(
        now.getMinutes()
      ).padStart(2, '0')}`;
      const fallbackDate =
        tanggal ||
        `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
          now.getDate()
        ).padStart(2, '0')}`;

      const created = normalizeTransaction({
        id: `trx-${Date.now()}`,
        tanggal: fallbackDate,
        jam,
        jalur: capitalizeChannel(payload.jalur),
        items: detailedItems,
        total,
      });

      mockTransactionStore = [created, ...mockTransactionStore];
      return created;
    }
    throw error;
  }
}

/**
 * Mengambil daftar transaksi via GET /api/v1/transactions dengan opsi filter tanggal, jalur, month, limit, dan page.
 * @param {{ tanggal?: string, jalur?: string, month?: string, limit?: number, page?: number }} [filters]
 */
export async function getTransactions({
  tanggal,
  jalur,
  month,
  limit,
  page,
} = {}) {
  const params = {};
  if (tanggal) params.tanggal = tanggal;
  const normalizedJalur = normalizeJalurParam(jalur);
  if (jalur && normalizedJalur !== 'all') params.jalur = normalizedJalur;
  if (month && month !== 'semua' && month !== 'all') params.month = month;
  if (limit) params.limit = Number(limit);
  if (page) params.page = Number(page);

  try {
    const response = await api.get('/api/v1/transactions', { params });
    const body = response.data?.data ?? response.data;
    const list = Array.isArray(body)
      ? body
      : Array.isArray(body?.transactions)
        ? body.transactions
        : [];
    return list.map(normalizeTransaction);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      let list = mockTransactionStore.map(normalizeTransaction);
      if (params.tanggal) {
        list = list.filter((trx) => trx.tanggal === params.tanggal);
      }
      if (params.jalur) {
        list = list.filter(
          (trx) => trx.jalur.toLowerCase() === params.jalur
        );
      }
      if (params.month) {
        list = list.filter((trx) => trx.tanggal.startsWith(params.month));
      }
      if (params.limit) {
        const pageNum = params.page || 1;
        const start = (pageNum - 1) * params.limit;
        list = list.slice(start, start + params.limit);
      }
      return list;
    }
    throw error;
  }
}

/**
 * Mengambil transaksi pada tanggal tertentu via GET /api/v1/transactions?tanggal=.
 */
export async function getTransactionsByDate(tanggal) {
  return getTransactions({ tanggal });
}

/**
 * Mengambil detail satu transaksi berdasarkan ID via GET /api/v1/transactions/:id.
 * @param {string} id
 */
export async function getTransactionById(id) {
  try {
    const response = await api.get(`/api/v1/transactions/${id}`);
    const body = response.data?.data ?? response.data;
    const rawTrx = body?.transaction ?? body;
    return normalizeTransaction(rawTrx);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const found = mockTransactionStore.find((trx) => String(trx.id) === String(id));
      if (!found) {
        throw new Error(`Transaksi dengan ID '${id}' tidak ditemukan.`);
      }
      return normalizeTransaction(found);
    }
    throw error;
  }
}

/**
 * Menghapus transaksi berdasarkan ID melalui DELETE /api/v1/transactions/:id.
 * @param {string} id
 */
export async function deleteTransaction(id) {
  try {
    await api.delete(`/api/v1/transactions/${id}`);
    return { ok: true };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      mockTransactionStore = mockTransactionStore.filter(
        (trx) => String(trx.id) !== String(id)
      );
      return { ok: true, isMock: true };
    }
    throw error;
  }
}

/**
 * Mengambil rekap transaksi bulanan atau keseluruhan via GET /api/v1/recap?month=.
 * Hari tanpa transaksi tidak ditampilkan.
 */
export async function getMonthlyRecap(bulan) {
  const monthParam = !bulan || bulan === 'semua' ? 'all' : bulan;

  try {
    const response = await api.get('/api/v1/recap', {
      params: { month: monthParam },
    });
    const data = response.data?.data ?? response.data ?? {};
    const rawDays = Array.isArray(data.recap)
      ? data.recap
      : Array.isArray(data.days)
        ? data.days
        : [];

    const days = rawDays
      .filter(
        (day) =>
          Number(day.jumlah_transaksi ?? day.jumlahTransaksi ?? day.transaksi ?? 0) > 0
      )
      .map((day) => ({
        tanggal: day.tanggal,
        jumlahTransaksi: Number(
          day.jumlah_transaksi ?? day.jumlahTransaksi ?? day.transaksi ?? 0
        ),
        rotiTerjual: Number(day.roti_terjual ?? day.rotiTerjual ?? 0),
        pendapatan: Number(day.pendapatan ?? 0),
      }));

    const summary = days.reduce(
      (acc, day) => {
        acc.pendapatan += day.pendapatan;
        acc.jumlahTransaksi += day.jumlahTransaksi;
        acc.rotiTerjual += day.rotiTerjual;
        return acc;
      },
      { pendapatan: 0, jumlahTransaksi: 0, rotiTerjual: 0 }
    );

    return { summary, days };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const filtered =
        monthParam === 'all'
          ? mockTransactionStore
          : mockTransactionStore.filter((trx) =>
              trx.tanggal.startsWith(monthParam)
            );

      const dayMap = new Map();
      filtered.forEach((trx) => {
        const entry = dayMap.get(trx.tanggal) || {
          tanggal: trx.tanggal,
          jumlahTransaksi: 0,
          rotiTerjual: 0,
          pendapatan: 0,
        };
        entry.jumlahTransaksi += 1;
        entry.rotiTerjual += countItemsQty(trx.items);
        entry.pendapatan += Number(trx.total || 0);
        dayMap.set(trx.tanggal, entry);
      });

      const days = Array.from(dayMap.values()).sort((a, b) =>
        b.tanggal.localeCompare(a.tanggal)
      );

      return {
        summary: aggregateTransactions(filtered),
        days,
      };
    }
    throw error;
  }
}

/**
 * Mengambil rekap untuk rentang bulan (format YYYY-MM, inklusif) dengan menyaring hasil rekap keseluruhan.
 * Hari tanpa transaksi tidak ditampilkan.
 */
export async function getRangeRecap({ startMonth, endMonth }) {
  const { days } = await getMonthlyRecap('semua');
  const filteredDays = days.filter((day) => {
    const monthKey = String(day.tanggal).slice(0, 7);
    return monthKey >= startMonth && monthKey <= endMonth;
  });

  const summary = filteredDays.reduce(
    (acc, day) => {
      acc.pendapatan += day.pendapatan;
      acc.jumlahTransaksi += day.jumlahTransaksi;
      acc.rotiTerjual += day.rotiTerjual;
      return acc;
    },
    { pendapatan: 0, jumlahTransaksi: 0, rotiTerjual: 0 }
  );

  return { summary, days: filteredDays };
}

/**
 * Mengambil detail rekap satu hari via GET /api/v1/recap/:tanggal?jalur=all|toko|mobil|online.
 * @param {string} tanggal Format YYYY-MM-DD
 * @param {string} [jalur='all'] 'all' | 'toko' | 'mobil' | 'online' (juga menerima 'Semua' | 'Toko' | 'Mobil' | 'Online')
 */
export async function getDailyRecap(tanggal, jalur = 'all') {
  const jalurParam = normalizeJalurParam(jalur);

  try {
    const response = await api.get(`/api/v1/recap/${tanggal}`, {
      params: { jalur: jalurParam },
    });
    const data = response.data?.data ?? response.data ?? {};
    const transaksi = Array.isArray(data.transaksi)
      ? data.transaksi.map(normalizeTransaction)
      : [];

    const rawSummary = data.summary ?? {};
    const rawPerJalur = rawSummary.pendapatan_per_jalur ?? data.perJalur ?? {};
    const rawProducts = data.roti_terjual ?? data.rotiTerjual ?? [];

    return {
      tanggal,
      filterJalur: jalurParam,
      summary: {
        pendapatan: Number(
          rawSummary.pendapatan_hari_ini ?? rawSummary.pendapatan ?? 0
        ),
        jumlahTransaksi: Number(
          rawSummary.jumlah_transaksi ?? rawSummary.jumlahTransaksi ?? transaksi.length
        ),
        rotiTerjual: Number(
          rawSummary.total_roti_terjual ?? rawSummary.rotiTerjual ?? 0
        ),
      },
      perJalur: {
        Toko: Number(rawPerJalur.toko ?? rawPerJalur.Toko ?? 0),
        Mobil: Number(rawPerJalur.mobil ?? rawPerJalur.Mobil ?? 0),
        Online: Number(rawPerJalur.online ?? rawPerJalur.Online ?? 0),
      },
      rotiTerjual: rawProducts.map((item) => ({
        produk_id: String(item.produk_id ?? item.id ?? item.nama_roti ?? item.nama),
        nama: item.nama_roti ?? item.nama ?? 'Roti',
        kategori: item.kategori ?? '-',
        hargaSatuan: Number(item.harga_satuan ?? item.harga ?? 0),
        jumlah: Number(item.jumlah_terjual ?? item.jumlah ?? 0),
        pendapatan: Number(item.subtotal ?? item.pendapatan ?? 0),
      })),
      transaksi,
    };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const dayTransactions = mockTransactionStore
        .filter((trx) => trx.tanggal === tanggal)
        .map(normalizeTransaction);

      const perJalur = { Toko: 0, Mobil: 0, Online: 0 };
      dayTransactions.forEach((trx) => {
        if (Object.hasOwn(perJalur, trx.jalur)) {
          perJalur[trx.jalur] += Number(trx.total || 0);
        }
      });

      const filteredTransactions =
        jalurParam === 'all'
          ? dayTransactions
          : dayTransactions.filter(
              (trx) => trx.jalur.toLowerCase() === jalurParam
            );

      const productMap = new Map();
      filteredTransactions.forEach((trx) => {
        trx.items.forEach((item) => {
          const existing = productMap.get(item.produk_id) || {
            produk_id: item.produk_id,
            nama: item.nama,
            kategori: item.kategori,
            hargaSatuan: Number(item.harga || 0),
            jumlah: 0,
            pendapatan: 0,
          };
          existing.jumlah += Number(item.jumlah || 0);
          existing.pendapatan += Number(item.harga || 0) * Number(item.jumlah || 0);
          productMap.set(item.produk_id, existing);
        });
      });

      const rotiTerjual = Array.from(productMap.values()).sort(
        (a, b) => b.jumlah - a.jumlah
      );

      return {
        tanggal,
        filterJalur: jalurParam,
        summary: aggregateTransactions(dayTransactions),
        perJalur,
        rotiTerjual,
        transaksi: filteredTransactions,
      };
    }
    throw error;
  }
}

/**
 * Mengambil ringkasan Dashboard untuk rentang tanggal tertentu melalui GET /api/v1/recap?month=all.
 */
export async function getDashboardSummary({ startDate, endDate }) {
  try {
    const { days } = await getMonthlyRecap('semua');
    const filtered = days.filter((day) => {
      if (startDate && day.tanggal < startDate) return false;
      if (endDate && day.tanggal > endDate) return false;
      return true;
    });
    return filtered.reduce(
      (acc, day) => {
        acc.pendapatan += day.pendapatan;
        acc.jumlahTransaksi += day.jumlahTransaksi;
        acc.rotiTerjual += day.rotiTerjual;
        return acc;
      },
      { pendapatan: 0, jumlahTransaksi: 0, rotiTerjual: 0 }
    );
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const filtered = mockTransactionStore.filter((trx) => {
        if (startDate && trx.tanggal < startDate) return false;
        if (endDate && trx.tanggal > endDate) return false;
        return true;
      });
      return aggregateTransactions(filtered);
    }
    throw error;
  }
}

/**
 * Mengekspor ringkasan rekap PDF secara lokal di browser.
 * Catatan: Backend Jempol Bakery API v1 (Postman) belum memiliki endpoint /api/v1/recap/export,
 * sehingga tidak memanggil /api/v1/recap/export agar tidak tertangkap rute /api/v1/recap/:date.
 */
export async function exportRecapPdf({ bulan, tanggal, dari, sampai } = {}) {
  const rangeLabel = dari && sampai ? `${dari}_sampai_${sampai}` : '';
  const filename = tanggal
    ? `rekap-jempol-bakery-${tanggal}.pdf`
    : `rekap-jempol-bakery-${rangeLabel || bulan || 'semua'}.pdf`;

  const label = tanggal
    ? `Rekap Harian Jempol Bakery - ${tanggal}`
    : `Rekap Transaksi Jempol Bakery - ${
        rangeLabel ? `${dari} s/d ${sampai}` : bulan || 'semua'
      }`;
  const blob = createSummaryPdfBlob(label);
  triggerFileDownload(blob, filename);
  return { ok: true, isClientGenerated: true };
}
