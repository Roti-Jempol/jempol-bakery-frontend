import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  EmptyState,
  Input,
  SummaryCard,
} from '../../components/ui';
import LookerEmbed from '../../features/dashboard/LookerEmbed';
import { getDashboardSummary } from '../../services/transactionService';
import { formatRupiah, getTodayISO, getYearMonthISO } from '../../utils/format';
import styles from './DashboardPage.module.css';

/**
 * Halaman Dashboard Admin (/admin) sesuai acuan 07-dashboard.
 * Grafik menggunakan Looker Studio iframe melalui LookerEmbed (tanpa membuat grafik sendiri).
 */
export default function DashboardPage() {
  const [startDate, setStartDate] = useState(() => `${getYearMonthISO(0)}-01`);
  const [endDate, setEndDate] = useState(() => getTodayISO());
  const [dateError, setDateError] = useState('');
  const [summary, setSummary] = useState({
    pendapatan: 0,
    jumlahTransaksi: 0,
    rotiTerjual: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadSummary = useCallback(async (start, end) => {
    if (start && end && start > end) {
      setDateError('Tanggal mulai tidak boleh melebihi tanggal akhir.');
      return;
    }
    setDateError('');
    setIsLoading(true);
    setError('');
    try {
      const data = await getDashboardSummary({ startDate: start, endDate: end });
      setSummary(data);
    } catch (err) {
      setError(
        err?.friendlyMessage || 'Gagal memuat ringkasan dashboard.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSummary(startDate, endDate);
  }, [startDate, endDate, loadSummary]);

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Dashboard</h1>
          <p className={styles.subtitle}>
            Pendapatan dan penjualan Jempol Bakery.
          </p>
        </div>

        <div className={styles.dateFilter}>
          <Input
            label="Dari tanggal"
            type="date"
            compact
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="Sampai tanggal"
            type="date"
            compact
            value={endDate}
            error={dateError}
            onChange={(e) => setEndDate(e.target.value)}
          />
        </div>
      </header>

      {isLoading && (
        <Card padding="lg">
          <p className={styles.stateText}>Memuat ringkasan penjualan...</p>
        </Card>
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat dashboard"
          description={error}
          action={
            <Button
              variant="primary"
              onClick={() => loadSummary(startDate, endDate)}
            >
              Coba Lagi
            </Button>
          }
        />
      )}

      {!isLoading && !error && (
        <>
          <div className={styles.summaryGrid}>
            <SummaryCard
              label="Pendapatan periode ini"
              value={formatRupiah(summary.pendapatan)}
            />
            <SummaryCard
              label="Jumlah transaksi"
              value={summary.jumlahTransaksi}
            />
            <SummaryCard
              label="Roti terjual"
              value={summary.rotiTerjual}
            />
          </div>

          {summary.jumlahTransaksi === 0 && (
            <Card padding="md">
              <p className={styles.emptyNotice}>
                Belum ada transaksi tercatat pada rentang tanggal yang dipilih.
              </p>
            </Card>
          )}
        </>
      )}

      <section className={styles.embedSection} aria-labelledby="looker-heading">
        <h2 id="looker-heading" className={styles.embedHeading}>
          Embed Looker Studio · Grafik pendapatan
        </h2>
        <LookerEmbed />
      </section>
    </div>
  );
}
