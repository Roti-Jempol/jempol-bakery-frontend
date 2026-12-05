import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Select,
  SummaryCard,
  Table,
  Toast,
} from '../../components/ui';
import {
  exportRecapPdf,
  getMonthlyRecap,
  getRangeRecap,
} from '../../services/transactionService';
import {
  formatBulan,
  formatRupiah,
  formatTanggal,
  getYearMonthISO,
} from '../../utils/format';
import styles from './RecapPage.module.css';

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const MONTH_OPTIONS = MONTH_NAMES.map((name, index) => ({
  value: String(index + 1).padStart(2, '0'),
  label: name,
}));

/**
 * Pemilih bulan + tahun ringkas. Nilai berformat YYYY-MM.
 */
function MonthYearPicker({ label, value, onChange, yearOptions }) {
  const [year, month] = value.split('-');
  return (
    <div className={styles.pickerGroup}>
      {label && <span className={styles.pickerLabel}>{label}</span>}
      <div className={styles.pickerFields}>
        <div className={styles.monthField}>
          <Select
            aria-label={`${label || 'Pilih'} bulan`}
            compact
            value={month}
            options={MONTH_OPTIONS}
            onChange={(e) => onChange(`${year}-${e.target.value}`)}
          />
        </div>
        <div className={styles.yearField}>
          <Select
            aria-label={`${label || 'Pilih'} tahun`}
            compact
            value={year}
            options={yearOptions}
            onChange={(e) => onChange(`${e.target.value}-${month}`)}
          />
        </div>
      </div>
    </div>
  );
}

/**
 * Halaman Rekap Transaksi (/admin/rekap): filter satu bulan atau rentang bulan + tahun.
 */
export default function RecapPage() {
  const yearOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = [];
    for (let y = currentYear - 3; y <= currentYear + 1; y += 1) {
      years.push({ value: String(y), label: String(y) });
    }
    return years;
  }, []);

  const [filterMode, setFilterMode] = useState('bulan');
  const [selectedMonth, setSelectedMonth] = useState(() => getYearMonthISO(0));
  const [startMonth, setStartMonth] = useState(() => getYearMonthISO(-2));
  const [endMonth, setEndMonth] = useState(() => getYearMonthISO(0));
  const rangeError =
    filterMode === 'rentang' && startMonth > endMonth
      ? 'Bulan awal tidak boleh melewati bulan akhir.'
      : '';
  const [recap, setRecap] = useState({
    summary: { pendapatan: 0, jumlahTransaksi: 0, rotiTerjual: 0 },
    days: [],
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState({
    visible: false,
    type: 'success',
    message: '',
  });

  const loadRecap = useCallback(async (mode, month, start, end) => {
    setIsLoading(true);
    setError('');
    try {
      const data =
        mode === 'rentang'
          ? await getRangeRecap({ startMonth: start, endMonth: end })
          : await getMonthlyRecap(month);
      setRecap(data);
    } catch (err) {
      setError(
        err?.friendlyMessage || 'Gagal memuat rekap transaksi. Silakan coba lagi.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (rangeError) {
      setRecap({
        summary: { pendapatan: 0, jumlahTransaksi: 0, rotiTerjual: 0 },
        days: [],
      });
      setError('');
      setIsLoading(false);
      return;
    }
    loadRecap(filterMode, selectedMonth, startMonth, endMonth);
  }, [filterMode, selectedMonth, startMonth, endMonth, rangeError, loadRecap]);

  const handleExportPdf = async () => {
    if (recap.days.length === 0) return;
    setIsExporting(true);
    try {
      await exportRecapPdf(
        filterMode === 'rentang'
          ? { dari: startMonth, sampai: endMonth }
          : { bulan: selectedMonth }
      );
      setToast({
        visible: true,
        type: 'success',
        message: 'File PDF rekap berhasil diunduh.',
      });
    } catch (err) {
      setToast({
        visible: true,
        type: 'error',
        message:
          err?.friendlyMessage || 'Gagal mengekspor PDF. Silakan coba lagi.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const columns = [
    {
      key: 'tanggal',
      label: 'TANGGAL',
      render: (row) => formatTanggal(row.tanggal, { shortMonth: true }),
    },
    { key: 'jumlahTransaksi', label: 'TRANSAKSI' },
    { key: 'rotiTerjual', label: 'ROTI TERJUAL' },
    {
      key: 'pendapatan',
      label: 'PENDAPATAN',
      render: (row) => formatRupiah(row.pendapatan),
    },
    {
      key: 'aksi',
      label: '',
      align: 'right',
      render: (row) => (
        <Link to={`/admin/rekap/${row.tanggal}`}>
          <Button variant="outline" size="sm">
            Lihat Detail
          </Button>
        </Link>
      ),
    },
  ];

  const isEmpty = !isLoading && !error && !rangeError && recap.days.length === 0;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerTop}>
          <div>
            <h1 className={styles.title}>Rekap Transaksi</h1>
            <p className={styles.subtitle}>
              Satu baris untuk setiap hari yang ada transaksinya.
            </p>
          </div>

          <Button
            variant="primary"
            size="sm"
            loading={isExporting}
            disabled={isLoading || isEmpty || Boolean(error) || Boolean(rangeError)}
            onClick={handleExportPdf}
          >
            {isExporting ? 'Mengekspor...' : 'Ekspor PDF'}
          </Button>
        </div>

        <div className={styles.controls}>
          <div className={styles.modeSwitch} role="group" aria-label="Mode filter rekap">
            <Chip
              active={filterMode === 'bulan'}
              onClick={() => setFilterMode('bulan')}
            >
              Satu bulan
            </Chip>
            <Chip
              active={filterMode === 'rentang'}
              onClick={() => setFilterMode('rentang')}
            >
              Rentang bulan
            </Chip>
          </div>

          {filterMode === 'bulan' ? (
            <MonthYearPicker
              label="Bulan"
              value={selectedMonth}
              onChange={setSelectedMonth}
              yearOptions={yearOptions}
            />
          ) : (
            <>
              <MonthYearPicker
                label="Dari"
                value={startMonth}
                onChange={setStartMonth}
                yearOptions={yearOptions}
              />
              <MonthYearPicker
                label="Sampai"
                value={endMonth}
                onChange={setEndMonth}
                yearOptions={yearOptions}
              />
            </>
          )}
        </div>
      </header>

      {rangeError && (
        <p className={styles.rangeError} role="alert">
          {rangeError}
        </p>
      )}

      {isLoading && (
        <Card padding="lg">
          <p className={styles.stateText}>Memuat rekap transaksi...</p>
        </Card>
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat rekap"
          description={error}
          action={
            <Button variant="primary" onClick={() => loadRecap(selectedMonth)}>
              Coba Lagi
            </Button>
          }
        />
      )}

      {isEmpty && (
        <EmptyState
          badge="0"
          title="Belum ada data transaksi pada bulan ini"
          description="Pilih bulan lain atau catat transaksi baru."
        />
      )}

      {!isLoading && !error && recap.days.length > 0 && (
        <>
          <div className={styles.summaryGrid}>
            <SummaryCard
              label={
                filterMode === 'rentang'
                  ? `Total pendapatan ${formatBulan(startMonth)} – ${formatBulan(endMonth)}`
                  : `Pendapatan ${formatBulan(selectedMonth)}`
              }
              value={formatRupiah(recap.summary.pendapatan)}
            />
            <SummaryCard
              label="Jumlah transaksi"
              value={recap.summary.jumlahTransaksi}
            />
            <SummaryCard
              label="Roti terjual"
              value={recap.summary.rotiTerjual}
            />
          </div>

          <Card padding="sm">
            <Table columns={columns} data={recap.days} rowKey="tanggal" />
          </Card>

          <p className={styles.footnote}>
            Ekspor PDF mengikuti filter yang dipilih: satu bulan, atau rentang bulan. Hari tanpa transaksi tidak ditampilkan.
          </p>
        </>
      )}

      <Toast
        isVisible={toast.visible}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
