import api, { shouldUseMockFallback } from './api';
import { createInitialDummyTransactions } from '../mocks/transactions';
import { getProducts } from '../features/products/productService';

// Penyimpanan sementara transaksi di memori (bukan localStorage)
let mockTransactionStore = createInitialDummyTransactions();

function summarizeRecapDays(days = []) {
  return days.reduce(
    (acc, day) => {
      acc.pendapatan += day.pendapatan;
      acc.jumlahTransaksi += day.jumlahTransaksi;
      acc.rotiTerjual += day.rotiTerjual;
      return acc;
    },
    { pendapatan: 0, jumlahTransaksi: 0, rotiTerjual: 0 }
  );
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

function extractFilenameFromDisposition(headerValue, fallbackName) {
  if (!headerValue) return fallbackName;

  const utf8Match = String(headerValue).match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    try {
      return decodeURIComponent(utf8Match[1].trim());
    } catch {
      return utf8Match[1].trim();
    }
  }

  const basicMatch = String(headerValue).match(/filename="?([^";]+)"?/i);
  if (basicMatch?.[1]) {
    return basicMatch[1].trim();
  }

  return fallbackName;
}

async function parseBlobErrorMessage(blob) {
  if (!(blob instanceof Blob)) return null;
  const type = String(blob.type || '').toLowerCase();
  if (type && !type.includes('json') && !type.includes('text')) {
    return null;
  }

  try {
    const text = await blob.text();
    const parsed = JSON.parse(text);
    return parsed?.message || null;
  } catch {
    return null;
  }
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

    const summary = summarizeRecapDays(days);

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

  const summary = summarizeRecapDays(filteredDays);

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
    return summarizeRecapDays(filtered);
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
 * Mengekspor rekap PDF dari endpoint backend GET /api/v1/recap/export.
 * @param {{ bulan?: string, tanggal?: string, dari?: string, sampai?: string }} [options]
 */
export async function exportRecapPdf({ bulan, tanggal, dari, sampai } = {}) {
  const params = {};
  if (tanggal) {
    params.tanggal = tanggal;
  } else if (dari && sampai) {
    params.dari = dari;
    params.sampai = sampai;
  } else if (bulan) {
    params.bulan = bulan === 'semua' ? 'all' : bulan;
  }

  const rangeLabel = dari && sampai ? `${dari}_sampai_${sampai}` : '';
  const fallbackFilename = tanggal
    ? `rekap-jempol-bakery-${tanggal}.pdf`
    : `rekap-jempol-bakery-${rangeLabel || bulan || 'semua'}.pdf`;

  try {
    const response = await api.get('/api/v1/recap/export', {
      params,
      responseType: 'blob',
    });

    const contentType = String(
      response.headers?.['content-type'] || response.data?.type || ''
    ).toLowerCase();
    if (contentType.includes('application/json')) {
      const msg = await parseBlobErrorMessage(response.data);
      const err = new Error(msg || 'Endpoint ekspor PDF belum mengembalikan file PDF.');
      err.friendlyMessage = err.message;
      throw err;
    }

    const filename = extractFilenameFromDisposition(
      response.headers?.['content-disposition'],
      fallbackFilename
    );
    const blob = new Blob([response.data], { type: 'application/pdf' });
    triggerFileDownload(blob, filename);
    return { ok: true };
  } catch (error) {
    if (error?.response?.data instanceof Blob) {
      const blobMsg = await parseBlobErrorMessage(error.response.data);
      throw {
        ...error,
        friendlyMessage:
          blobMsg ||
          error.friendlyMessage ||
          'Gagal mengekspor PDF dari server.',
      };
    }

    if (!error?.response) {
      throw {
        ...error,
        friendlyMessage:
          error?.friendlyMessage ||
          'Server backend tidak terjangkau. Ekspor PDF memerlukan koneksi ke backend.',
      };
    }

    throw error;
  }
}
