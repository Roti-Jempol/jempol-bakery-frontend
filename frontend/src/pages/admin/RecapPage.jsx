import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Button,
  Card,
  EmptyState,
  Select,
  SummaryCard,
  Table,
  Toast,
} from '../../components/ui';
import {
  exportRecapPdf,
  getMonthlyRecap,
} from '../../services/transactionService';
import {
  formatBulan,
  formatRupiah,
  formatTanggal,
  getTodayISO,
  getYearMonthISO,
} from '../../utils/format';
import styles from './RecapPage.module.css';

/**
 * Halaman Rekap Transaksi Bulanan (/admin/rekap) sesuai acuan 05 & 13.
 */
export default function RecapPage() {
  const monthOptions = useMemo(() => {
    const current = getYearMonthISO(0);
    const prev1 = getYearMonthISO(-1);
    const prev2 = getYearMonthISO(-2);
    const next1 = getYearMonthISO(1);
    return [
      { value: current, label: formatBulan(current) },
      { value: prev1, label: formatBulan(prev1) },
      { value: prev2, label: formatBulan(prev2) },
      { value: next1, label: `${formatBulan(next1)} (Kosong)` },
      { value: 'semua', label: 'Semua' },
    ];
  }, []);

  const [selectedMonth, setSelectedMonth] = useState(() => getYearMonthISO(0));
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

  const loadRecap = useCallback(async (bulan) => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getMonthlyRecap(bulan);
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
    loadRecap(selectedMonth);
  }, [selectedMonth, loadRecap]);

  const handleExportPdf = async () => {
    if (recap.days.length === 0) return;
    setIsExporting(true);
    try {
      await exportRecapPdf({ bulan: selectedMonth });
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

  const isEmpty = !isLoading && !error && recap.days.length === 0;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Rekap Transaksi</h1>
          <p className={styles.subtitle}>
            Satu baris untuk setiap hari yang ada transaksinya.
          </p>
        </div>

        <div className={styles.controls}>
          <div className={styles.monthSelect}>
            <Select
              aria-label="Filter bulan rekap"
              compact
              value={selectedMonth}
              options={monthOptions}
              onChange={(e) => setSelectedMonth(e.target.value)}
            />
          </div>
          <Link to={`/admin/rekap/${getTodayISO()}`}>
            <Button variant="outline" size="sm">
              Detail Harian
            </Button>
          </Link>
          <Button
            variant="primary"
            size="sm"
            loading={isExporting}
            disabled={isLoading || isEmpty || Boolean(error)}
            onClick={handleExportPdf}
          >
            {isExporting ? 'Mengekspor...' : 'Ekspor PDF'}
          </Button>
        </div>
      </header>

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
                selectedMonth === 'semua'
                  ? 'Total pendapatan'
                  : 'Pendapatan bulan ini'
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
            Ekspor PDF mengikuti filter: pilih satu bulan untuk rekap bulan itu, atau Semua untuk keseluruhan. Hari tanpa transaksi tidak ditampilkan.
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
