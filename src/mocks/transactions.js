// DUMMY: Data transaksi contoh di memori selama backend /api/v1/transaksi dan /api/v1/rekap belum terhubung.
import { getTodayISO, getYearMonthISO } from '../utils/format';

function buildDateInMonth(yearMonth, day) {
  const [y, m] = yearMonth.split('-').map(Number);
  const maxDay = new Date(y, m, 0).getDate();
  const safeDay = Math.min(Math.max(1, day), maxDay);
  return `${yearMonth}-${String(safeDay).padStart(2, '0')}`;
}

/**
 * Membuat daftar transaksi dummy awal (bulan berjalan + bulan sebelumnya; bulan depan dibiarkan kosong).
 */
export function createInitialDummyTransactions() {
  const today = getTodayISO();
  const currentMonth = getYearMonthISO(0);
  const prevMonth = getYearMonthISO(-1);

  const todayDay = Number(today.split('-')[2]);
  const yesterday = buildDateInMonth(currentMonth, Math.max(1, todayDay - 1));
  const twoDaysAgo = buildDateInMonth(currentMonth, Math.max(1, todayDay - 2));
  const prevDay1 = buildDateInMonth(prevMonth, 24);
  const prevDay2 = buildDateInMonth(prevMonth, 18);

  return [
    {
      id: 'trx-101',
      tanggal: today,
      jam: '09.15',
      jalur: 'Toko',
      items: [
        { produk_id: 'roti-cokelat', nama: 'Roti Cokelat', kategori: 'Roti Manis', harga: 8000, jumlah: 2 },
      ],
      total: 16000,
    },
    {
      id: 'trx-102',
      tanggal: today,
      jam: '10.40',
      jalur: 'Mobil',
      items: [
        { produk_id: 'roti-abon', nama: 'Roti Abon', kategori: 'Roti Gurih', harga: 10000, jumlah: 3 },
      ],
      total: 30000,
    },
    {
      id: 'trx-103',
      tanggal: today,
      jam: '11.05',
      jalur: 'Online',
      items: [
        { produk_id: 'roti-tawar-original', nama: 'Roti Tawar Original', kategori: 'Roti Tawar', harga: 22000, jumlah: 1 },
      ],
      total: 22000,
    },
    {
      id: 'trx-104',
      tanggal: today,
      jam: '13.20',
      jalur: 'Toko',
      items: [
        { produk_id: 'roti-keju', nama: 'Roti Keju', kategori: 'Roti Manis', harga: 9000, jumlah: 4 },
      ],
      total: 36000,
    },
    {
      id: 'trx-105',
      tanggal: yesterday,
      jam: '08.50',
      jalur: 'Toko',
      items: [
        { produk_id: 'roti-cokelat', nama: 'Roti Cokelat', kategori: 'Roti Manis', harga: 8000, jumlah: 6 },
        { produk_id: 'roti-keju', nama: 'Roti Keju', kategori: 'Roti Manis', harga: 9000, jumlah: 4 },
      ],
      total: 84000,
    },
    {
      id: 'trx-106',
      tanggal: yesterday,
      jam: '15.10',
      jalur: 'Mobil',
      items: [
        { produk_id: 'roti-abon', nama: 'Roti Abon', kategori: 'Roti Gurih', harga: 10000, jumlah: 5 },
      ],
      total: 50000,
    },
    {
      id: 'trx-107',
      tanggal: twoDaysAgo,
      jam: '10.05',
      jalur: 'Online',
      items: [
        { produk_id: 'roti-tawar-original', nama: 'Roti Tawar Original', kategori: 'Roti Tawar', harga: 22000, jumlah: 3 },
        { produk_id: 'roti-pisang', nama: 'Roti Pisang', kategori: 'Roti Manis', harga: 8000, jumlah: 5 },
      ],
      total: 106000,
    },
    {
      id: 'trx-108',
      tanggal: prevDay1,
      jam: '09.30',
      jalur: 'Toko',
      items: [
        { produk_id: 'roti-cokelat', nama: 'Roti Cokelat', kategori: 'Roti Manis', harga: 8000, jumlah: 10 },
      ],
      total: 80000,
    },
    {
      id: 'trx-109',
      tanggal: prevDay2,
      jam: '14.15',
      jalur: 'Mobil',
      items: [
        { produk_id: 'roti-sosis', nama: 'Roti Sosis', kategori: 'Roti Gurih', harga: 9000, jumlah: 8 },
      ],
      total: 72000,
    },
  ];
}
