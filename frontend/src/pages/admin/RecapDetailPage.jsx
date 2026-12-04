import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Input,
  SummaryCard,
  Table,
  Toast,
} from '../../components/ui';
import {
  exportRecapPdf,
  getDailyRecap,
} from '../../services/transactionService';
import { formatRupiah, formatTanggal } from '../../utils/format';
import styles from './RecapDetailPage.module.css';

const CHANNEL_FILTERS = ['Semua', 'Toko', 'Mobil', 'Online'];
const CHANNELS = ['Toko', 'Mobil', 'Online'];

const PRODUCT_COLUMNS = [
  { key: 'nama', label: 'ROTI' },
  { key: 'kategori', label: 'KATEGORI' },
  { key: 'jumlah', label: 'JUMLAH' },
  {
    key: 'pendapatan',
    label: 'PENDAPATAN',
    align: 'right',
    render: (row) => formatRupiah(row.pendapatan),
  },
];

const TRANSACTION_COLUMNS = [
  { key: 'jam', label: 'JAM' },
  { key: 'jalur', label: 'JALUR' },
  { key: 'itemSummary', label: 'ITEM' },
  {
    key: 'total',
    label: 'TOTAL',
    align: 'right',
    render: (row) => formatRupiah(row.total),
  },
];

/**
 * Halaman Detail Rekap Harian (/admin/rekap/:tanggal) sesuai acuan 12-rekap-harian.
 */
export default function RecapDetailPage() {
  const { tanggal } = useParams();
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState('Semua');
  const [recap, setRecap] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState({
    visible: false,
    type: 'success',
    message: '',
  });

  const loadDailyRecap = useCallback(async (targetDate) => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getDailyRecap(targetDate);
      setRecap(data);
    } catch (err) {
      setError(
        err?.friendlyMessage || 'Gagal memuat detail rekap harian.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDailyRecap(tanggal);
  }, [tanggal, loadDailyRecap]);

  const filteredTransactions = useMemo(() => {
    if (!recap?.transaksi) return [];
    if (selectedChannel === 'Semua') return recap.transaksi;
    return recap.transaksi.filter((trx) => trx.jalur === selectedChannel);
  }, [recap, selectedChannel]);

  const maxChannelIncome = useMemo(() => {
    if (!recap?.perJalur) return 1;
    const values = CHANNELS.map((ch) => Number(recap.perJalur[ch] || 0));
    return Math.max(1, ...values);
  }, [recap]);

  const handleExportDay = async () => {
    setIsExporting(true);
    try {
      await exportRecapPdf({ tanggal });
      setToast({
        visible: true,
        type: 'success',
        message: 'PDF rekap harian berhasil diunduh.',
      });
    } catch (err) {
      setToast({
        visible: true,
        type: 'error',
        message:
          err?.friendlyMessage || 'Gagal mengekspor PDF harian.',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const hasData = !isLoading && !error && recap && recap.transaksi.length > 0;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.titleRow}>
          <Link to="/admin/rekap">
            <Button variant="outline" size="sm">
              ← Kembali
            </Button>
          </Link>
          <h1 className={styles.title}>Rekap {formatTanggal(tanggal)}</h1>
        </div>

        <div className={styles.headerActions}>
          <div className={styles.datePickerWrap}>
            <Input
              aria-label="Pilih tanggal rekap"
              type="date"
              compact
              value={tanggal}
              onChange={(e) => {
                const nextDate = e.target.value;
                if (nextDate && nextDate !== tanggal) {
                  navigate(`/admin/rekap/${nextDate}`);
                }
              }}
            />
          </div>
          <Button
            variant="primary"
            size="sm"
            loading={isExporting}
            disabled={!hasData}
            onClick={handleExportDay}
          >
            {isExporting ? 'Mengekspor...' : 'Ekspor PDF'}
          </Button>
        </div>
      </header>

      <div className={styles.filterBar} role="group" aria-label="Filter jalur penjualan">
        <span className={styles.filterLabel}>Jalur</span>
        <div className={styles.channelChips}>
          {CHANNEL_FILTERS.map((channel) => (
            <Chip
              key={channel}
              active={selectedChannel === channel}
              className={styles.channelChip}
              onClick={() => setSelectedChannel(channel)}
            >
              {channel}
            </Chip>
          ))}
        </div>
      </div>

      {isLoading && (
        <Card padding="lg">
          <p className={styles.stateText}>Memuat detail rekap harian...</p>
        </Card>
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat detail rekap"
          description={error}
          action={
            <Button variant="primary" onClick={() => loadDailyRecap(tanggal)}>
              Coba Lagi
            </Button>
          }
        />
      )}

      {!isLoading && !error && (!recap || recap.transaksi.length === 0) && (
        <EmptyState
          badge="0"
          title="Belum ada data transaksi pada tanggal ini"
          description="Pilih tanggal lain, catat transaksi baru, atau kembali ke daftar rekap bulanan."
          action={
            <Link to="/admin/rekap">
              <Button variant="outline">Kembali ke Rekap</Button>
            </Link>
          }
        />
      )}

      {hasData && (
        <>
          <div className={styles.summaryGrid}>
            <SummaryCard
              label="Pendapatan hari ini"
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

          <section className={styles.section} aria-labelledby="per-jalur-heading">
            <h2 id="per-jalur-heading" className={styles.sectionTitle}>
              Pendapatan per jalur
            </h2>
            <div className={styles.summaryGrid}>
              {CHANNELS.map((channel) => {
                const amount = Number(recap.perJalur[channel] || 0);
                const barWidth =
                  amount > 0 ? Math.max(12, Math.round((amount / maxChannelIncome) * 100)) : 0;
                return (
                  <Card key={channel} padding="md" className={styles.channelCard}>
                    <span className={styles.channelLabel}>{channel}</span>
                    <strong className={styles.channelValue}>
                      {formatRupiah(amount)}
                    </strong>
                    <div className={styles.barTrack} aria-hidden="true">
                      <div
                        className={styles.barFill}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <Card padding="lg" className={styles.tableCard}>
            <h2 className={styles.sectionTitle}>Roti Terjual</h2>
            <Table
              columns={PRODUCT_COLUMNS}
              data={recap.rotiTerjual}
              rowKey="produk_id"
              emptyMessage="Belum ada data roti terjual."
            />
          </Card>

          <Card padding="lg" className={styles.tableCard}>
            <h2 className={styles.sectionTitle}>Detail Transaksi</h2>
            <Table
              columns={TRANSACTION_COLUMNS}
              data={filteredTransactions}
              rowKey="id"
              emptyMessage={`Belum ada transaksi pada jalur ${selectedChannel}.`}
            />
          </Card>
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
