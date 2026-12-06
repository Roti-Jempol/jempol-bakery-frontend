/**
 * Format angka menjadi mata uang Rupiah tanpa desimal (contoh: Rp8.000).
 * @param {number} amount
 * @returns {string}
 */
export function formatRupiah(amount) {
  const numeric = Number(amount) || 0;
  return `Rp${numeric.toLocaleString('id-ID')}`;
}

/**
 * Menyaring string agar hanya menyisakan karakter angka (0-9).
 * @param {string} value
 * @returns {string}
 */
export function onlyDigits(value = '') {
  return String(value).replace(/\D/g, '');
}

/**
 * Menghapus karakter angka (0-9) untuk kolom teks yang tidak membutuhkan angka.
 * @param {string} value
 * @returns {string}
 */
export function stripDigits(value = '') {
  return String(value).replace(/\d/g, '');
}

/**
 * Memformat string angka murni menjadi tampilan ribuan bertitik (contoh: '8000' -> '8.000').
 * @param {string|number} digits
 * @returns {string}
 */
export function formatRibuan(digits) {
  const cleaned = onlyDigits(digits);
  if (!cleaned) return '';
  const normalized = cleaned.replace(/^0+(?=\d)/, '');
  return Number(normalized).toLocaleString('id-ID');
}

/**
 * Mengubah string YYYY-MM-DD atau Date menjadi Date lokal tanpa pergeseran zona waktu.
 * @param {string|Date} dateInput
 * @returns {Date|null}
 */
function parseLocalDate(dateInput) {
  if (dateInput instanceof Date) {
    return Number.isNaN(dateInput.getTime()) ? null : dateInput;
  }
  if (typeof dateInput === 'string') {
    const match = dateInput.trim().match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (match) {
      const year = Number(match[1]);
      const month = Number(match[2]);
      const day = Number(match[3]);
      return new Date(year, month - 1, day);
    }
    const parsed = new Date(dateInput);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

/**
 * Format tanggal ke Bahasa Indonesia (contoh: 25 November 2026 atau 25 Nov 2026).
 * @param {string|Date} dateInput
 * @param {{ shortMonth?: boolean }} [options]
 * @returns {string}
 */
export function formatTanggal(dateInput, options = {}) {
  const date = parseLocalDate(dateInput);
  if (!date) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: options.shortMonth ? 'short' : 'long',
    year: 'numeric',
  });
}

/**
 * Alias untuk formatTanggal agar kompatibel dengan pemanggilan lama.
 */
export const formatTanggalIndonesia = formatTanggal;

/**
 * Format string YYYY-MM menjadi nama bulan dan tahun Indonesia (contoh: November 2026).
 * @param {string} yearMonth
 * @returns {string}
 */
export function formatBulan(yearMonth) {
  if (!yearMonth || yearMonth === 'semua') return 'Semua';
  const match = String(yearMonth).match(/^(\d{4})-(\d{2})$/);
  if (!match) return yearMonth;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  return date.toLocaleDateString('id-ID', {
    month: 'long',
    year: 'numeric',
  });
}

/**
 * Mengembalikan tanggal hari ini dalam format YYYY-MM-DD (waktu lokal).
 * @returns {string}
 */
export function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Mengembalikan YYYY-MM dari objek Date lokal dengan offset bulan.
 * @param {number} [monthOffset=0]
 * @returns {string}
 */
export function getYearMonthISO(monthOffset = 0) {
  const now = new Date();
  const target = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
  const y = target.getFullYear();
  const m = String(target.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}
