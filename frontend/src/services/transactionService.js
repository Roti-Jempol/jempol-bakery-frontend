import api from './api';
import { createInitialDummyTransactions } from '../mocks/transactions';
import { getProducts } from './productService';

const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

// Penyimpanan sementara transaksi di memori (bukan localStorage)
let mockTransactionStore = createInitialDummyTransactions();

function shouldUseMockFallback(error) {
  return USE_MOCK_FALLBACK && !error?.response;
}

function summarizeItemText(items = []) {
  if (!items.length) return '-';
  return items.map((item) => `${item.jumlah} ${item.nama}`).join(', ');
}

function countItemsQty(items = []) {
  return items.reduce((sum, item) => sum + Number(item.jumlah || 0), 0);
}

function normalizeTransaction(trx) {
  const items = Array.isArray(trx.items)
    ? trx.items.map((item) => ({
        produk_id: String(item.produk_id ?? item.productId ?? item.id ?? ''),
        nama: item.nama ?? item.name ?? 'Roti',
        kategori: item.kategori ?? item.category ?? 'Roti Manis',
        harga: Number(item.harga ?? item.price ?? 0),
        jumlah: Number(item.jumlah ?? item.qty ?? item.quantity ?? 0),
      }))
    : [];

  return {
    id: String(trx.id ?? trx._id ?? Date.now()),
    tanggal: String(trx.tanggal ?? trx.date ?? '').slice(0, 10),
    jam: trx.jam ?? trx.time ?? '00.00',
    jalur: trx.jalur ?? trx.channel ?? 'Toko',
    items,
    itemSummary: trx.itemSummary ?? summarizeItemText(items),
    total: Number(trx.total ?? 0),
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

function createDummyPdfBlob(titleText) {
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

/**
 * Mencatat transaksi baru ke POST /api/v1/transaksi dengan body { tanggal, jalur, items: [{ produk_id, jumlah }] }.
 */
export async function createTransaction({ tanggal, jalur, items }) {
  const payload = {
    tanggal,
    jalur,
    items: items.map((item) => ({
      produk_id: item.produk_id,
      jumlah: Number(item.jumlah),
    })),
  };

  try {
    const response = await api.post('/api/v1/transaksi', payload);
    const data = response.data?.data ?? response.data;
    return normalizeTransaction(data);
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

      const created = normalizeTransaction({
        id: `trx-${Date.now()}`,
        tanggal,
        jam,
        jalur,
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
 * Mengambil transaksi pada tanggal tertentu via GET /api/v1/transaksi?tanggal=.
 */
export async function getTransactionsByDate(tanggal) {
  try {
    const response = await api.get('/api/v1/transaksi', {
      params: { tanggal },
    });
    const list = Array.isArray(response.data)
      ? response.data
      : response.data?.data ?? [];
    return list.map(normalizeTransaction);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      return mockTransactionStore
        .filter((trx) => trx.tanggal === tanggal)
        .map(normalizeTransaction);
    }
    throw error;
  }
}

/**
 * Mengambil rekap transaksi bulanan atau keseluruhan via GET /api/v1/rekap?bulan=.
 * Hari tanpa transaksi tidak ditampilkan.
 */
export async function getMonthlyRecap(bulan) {
  try {
    const response = await api.get('/api/v1/rekap', {
      params: { bulan },
    });
    const data = response.data?.data ?? response.data ?? {};
    const days = Array.isArray(data.days ?? data.harian)
      ? data.days ?? data.harian
      : [];
    return {
      summary: {
        pendapatan: Number(data.summary?.pendapatan ?? data.pendapatan ?? 0),
        jumlahTransaksi: Number(
          data.summary?.jumlahTransaksi ?? data.jumlahTransaksi ?? 0
        ),
        rotiTerjual: Number(
          data.summary?.rotiTerjual ?? data.rotiTerjual ?? 0
        ),
      },
      days: days
        .filter((day) => Number(day.jumlahTransaksi ?? day.transaksi ?? 0) > 0)
        .map((day) => ({
          tanggal: day.tanggal,
          jumlahTransaksi: Number(day.jumlahTransaksi ?? day.transaksi ?? 0),
          rotiTerjual: Number(day.rotiTerjual ?? 0),
          pendapatan: Number(day.pendapatan ?? 0),
        })),
    };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const filtered =
        !bulan || bulan === 'semua'
          ? mockTransactionStore
          : mockTransactionStore.filter((trx) => trx.tanggal.startsWith(bulan));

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
 * Mengambil detail rekap satu hari via GET /api/v1/rekap/:tanggal.
 */
export async function getDailyRecap(tanggal) {
  try {
    const response = await api.get(`/api/v1/rekap/${tanggal}`);
    const data = response.data?.data ?? response.data ?? {};
    const transaksi = Array.isArray(data.transaksi)
      ? data.transaksi.map(normalizeTransaction)
      : [];

    return {
      tanggal,
      summary: {
        pendapatan: Number(data.summary?.pendapatan ?? 0),
        jumlahTransaksi: Number(data.summary?.jumlahTransaksi ?? transaksi.length),
        rotiTerjual: Number(data.summary?.rotiTerjual ?? 0),
      },
      perJalur: {
        Toko: Number(data.perJalur?.Toko ?? 0),
        Mobil: Number(data.perJalur?.Mobil ?? 0),
        Online: Number(data.perJalur?.Online ?? 0),
      },
      rotiTerjual: Array.isArray(data.rotiTerjual) ? data.rotiTerjual : [],
      transaksi,
    };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const dayTransactions = mockTransactionStore
        .filter((trx) => trx.tanggal === tanggal)
        .map(normalizeTransaction);

      const perJalur = { Toko: 0, Mobil: 0, Online: 0 };
      const productMap = new Map();

      dayTransactions.forEach((trx) => {
        if (Object.hasOwn(perJalur, trx.jalur)) {
          perJalur[trx.jalur] += Number(trx.total || 0);
        }
        trx.items.forEach((item) => {
          const existing = productMap.get(item.produk_id) || {
            produk_id: item.produk_id,
            nama: item.nama,
            kategori: item.kategori,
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
        summary: aggregateTransactions(dayTransactions),
        perJalur,
        rotiTerjual,
        transaksi: dayTransactions,
      };
    }
    throw error;
  }
}

/**
 * Mengambil ringkasan Dashboard untuk rentang tanggal tertentu.
 */
export async function getDashboardSummary({ startDate, endDate }) {
  try {
    const response = await api.get('/api/v1/rekap', {
      params: { start: startDate, end: endDate },
    });
    const data = response.data?.data ?? response.data ?? {};
    return {
      pendapatan: Number(data.summary?.pendapatan ?? data.pendapatan ?? 0),
      jumlahTransaksi: Number(
        data.summary?.jumlahTransaksi ?? data.jumlahTransaksi ?? 0
      ),
      rotiTerjual: Number(data.summary?.rotiTerjual ?? data.rotiTerjual ?? 0),
    };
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
 * Mengekspor rekap PDF melalui GET /api/v1/rekap/export?bulan= atau ?tanggal= dan mengunduhnya.
 */
export async function exportRecapPdf({ bulan, tanggal } = {}) {
  const params = {};
  if (bulan) params.bulan = bulan;
  if (tanggal) params.tanggal = tanggal;

  const filename = tanggal
    ? `rekap-jempol-bakery-${tanggal}.pdf`
    : `rekap-jempol-bakery-${bulan || 'semua'}.pdf`;

  try {
    const response = await api.get('/api/v1/rekap/export', {
      params,
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    triggerFileDownload(blob, filename);
    return { ok: true };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const label = tanggal
        ? `Rekap Harian Jempol Bakery - ${tanggal}`
        : `Rekap Transaksi Jempol Bakery - ${bulan || 'semua'}`;
      const blob = createDummyPdfBlob(label);
      triggerFileDownload(blob, filename);
      return { ok: true, isMock: true };
    }
    throw error;
  }
}
