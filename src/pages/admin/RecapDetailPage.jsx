import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Input,
  Skeleton,
  SummaryCard,
  SummaryCardsSkeleton,
  Table,
  TableSkeleton,
} from '../../components/ui';
import {
  exportRecapPdf,
  getDailyRecap,
} from '../../services/transactionService';
import { formatRupiah, formatTanggal } from '../../utils/format';
import { cn } from '@/lib/utils';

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
 * Halaman Detail Rekap Harian (/admin/rekap/:tanggal).
 */
export default function RecapDetailPage() {
  const { tanggal } = useParams();
  const navigate = useNavigate();
  const [selectedChannel, setSelectedChannel] = useState('Semua');
  const [recap, setRecap] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [isExporting, setIsExporting] = useState(false);

  const loadDailyRecap = useCallback(async (targetDate, channel = 'Semua') => {
    setIsLoading(true);
    setError('');
    try {
      const data = await getDailyRecap(targetDate, channel);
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
    loadDailyRecap(tanggal, selectedChannel);
  }, [tanggal, selectedChannel, loadDailyRecap]);

  const displayedTransactions = recap?.transaksi ?? [];

  const maxChannelIncome = useMemo(() => {
    if (!recap?.perJalur) return 1;
    const values = CHANNELS.map((ch) => Number(recap.perJalur[ch] || 0));
    return Math.max(1, ...values);
  }, [recap]);

  const handleExportDay = async () => {
    setIsExporting(true);
    try {
      await exportRecapPdf({ tanggal });
      toast.success('PDF rekap harian berhasil diunduh.');
    } catch (err) {
      toast.error(err?.friendlyMessage || 'Gagal mengekspor PDF harian.');
    } finally {
      setIsExporting(false);
    }
  };

  const hasData =
    !isLoading && !error && recap && recap.summary.jumlahTransaksi > 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
        <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4 md:flex-nowrap">
          <Link to="/admin/rekap">
            <Button variant="outline" size="sm">
              Kembali
            </Button>
          </Link>
          <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[38px]">
            Rekap {formatTanggal(tanggal)}
          </h1>
        </div>

        <div className="flex w-full flex-wrap items-center gap-3 md:w-auto md:flex-nowrap">
          <div className="min-w-0 flex-1 sm:w-[162px] sm:flex-none">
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

      <div
        className="flex w-full flex-wrap items-center gap-2 rounded-[11px] border border-[rgba(123,74,42,0.16)] bg-cream-card p-2 shadow-card-sm sm:inline-flex sm:w-fit sm:py-1 sm:pl-3 sm:pr-1.5"
        role="group"
        aria-label="Filter jalur penjualan"
      >
        <span className="pr-1 text-[13px] font-bold text-brown-medium">
          Jalur
        </span>
        <div className="inline-flex flex-wrap items-center gap-1">
          {CHANNEL_FILTERS.map((channel) => (
            <Chip
              key={channel}
              active={selectedChannel === channel}
              className={cn(
                'h-[30px] min-h-[30px] rounded-[7px] px-3 text-[13px]',
                selectedChannel !== channel && 'border-transparent'
              )}
              onClick={() => setSelectedChannel(channel)}
            >
              {channel}
            </Chip>
          ))}
        </div>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-6" role="status" aria-busy="true">
          <span className="sr-only">Memuat detail rekap harian...</span>
          <SummaryCardsSkeleton count={3} label="" />
          <div className="grid grid-cols-1 gap-5 min-[481px]:grid-cols-2 md:grid-cols-3">
            {Array.from({ length: 3 }).map((_, idx) => (
              <Card key={idx} padding="md" className="flex flex-col gap-2">
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-6 w-32" />
                <Skeleton className="mt-1 h-3 w-full rounded-xs" />
              </Card>
            ))}
          </div>
          <TableSkeleton rows={4} columns={4} label="" />
        </div>
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat detail rekap"
          description={error}
          action={
            <Button
              variant="primary"
              onClick={() => loadDailyRecap(tanggal, selectedChannel)}
            >
              Coba Lagi
            </Button>
          }
        />
      )}

      {!isLoading && !error && (!recap || recap.summary.jumlahTransaksi === 0) && (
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
          <div className="grid grid-cols-1 gap-5 min-[481px]:grid-cols-2 md:grid-cols-3">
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

          <section className="flex flex-col gap-4" aria-labelledby="per-jalur-heading">
            <h2
              id="per-jalur-heading"
              className="text-[18px] font-extrabold sm:text-[19px] md:text-[21px]"
            >
              Pendapatan per jalur
            </h2>
            <div className="grid grid-cols-1 gap-5 min-[481px]:grid-cols-2 md:grid-cols-3">
              {CHANNELS.map((channel) => {
                const amount = Number(recap.perJalur[channel] || 0);
                const barWidth =
                  amount > 0
                    ? Math.max(12, Math.round((amount / maxChannelIncome) * 100))
                    : 0;
                return (
                  <Card key={channel} padding="md" className="flex flex-col gap-2">
                    <span className="text-[15px] font-bold text-brown-medium">
                      {channel}
                    </span>
                    <strong className="text-[18px] font-extrabold sm:text-[19px] md:text-[21px]">
                      {formatRupiah(amount)}
                    </strong>
                    <div
                      className="mt-1 h-3 w-full overflow-hidden rounded-xs bg-cream-dark"
                      aria-hidden="true"
                    >
                      <div
                        className="h-full rounded-xs bg-honey"
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </Card>
                );
              })}
            </div>
          </section>

          <Card padding="lg" className="flex flex-col gap-4 p-4 sm:p-6 md:p-8">
            <h2 className="text-[18px] font-extrabold sm:text-[19px] md:text-[21px]">
              Roti Terjual
            </h2>
            <div className="flex flex-col gap-2.5 sm:hidden">
              {recap.rotiTerjual.length === 0 ? (
                <p className="py-3 text-center text-[14.5px] text-brown-medium">
                  {selectedChannel === 'Semua'
                    ? 'Belum ada data roti terjual.'
                    : `Belum ada roti terjual pada jalur ${selectedChannel}.`}
                </p>
              ) : (
                recap.rotiTerjual.map((row) => (
                  <div
                    key={row.produk_id}
                    className="flex items-center justify-between gap-3 rounded-card border border-cream-border bg-cream px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="break-words text-[15px] font-extrabold text-brown-darker">
                        {row.nama}
                      </p>
                      <p className="text-[13px] text-brown-medium">
                        {row.kategori} &middot; {row.jumlah} terjual
                      </p>
                    </div>
                    <strong className="shrink-0 text-[15px] font-extrabold text-brown-darker">
                      {formatRupiah(row.pendapatan)}
                    </strong>
                  </div>
                ))
              )}
            </div>
            <div className="hidden sm:block">
              <Table
                columns={PRODUCT_COLUMNS}
                data={recap.rotiTerjual}
                rowKey="produk_id"
                emptyMessage={
                  selectedChannel === 'Semua'
                    ? 'Belum ada data roti terjual.'
                    : `Belum ada roti terjual pada jalur ${selectedChannel}.`
                }
              />
            </div>
          </Card>

          <Card padding="lg" className="flex flex-col gap-4 p-4 sm:p-6 md:p-8">
            <h2 className="text-[18px] font-extrabold sm:text-[19px] md:text-[21px]">
              Detail Transaksi
            </h2>
            <div className="flex flex-col gap-2.5 sm:hidden">
              {displayedTransactions.length === 0 ? (
                <p className="py-3 text-center text-[14.5px] text-brown-medium">
                  {`Belum ada transaksi pada jalur ${selectedChannel}.`}
                </p>
              ) : (
                displayedTransactions.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-col gap-1.5 rounded-card border border-cream-border bg-cream px-3.5 py-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="rounded-xs bg-honey-pale px-2 py-0.5 text-[12px] font-bold text-brown-darker">
                          {row.jalur}
                        </span>
                        <span className="text-[13px] font-bold text-brown-medium">
                          {row.jam}
                        </span>
                      </div>
                      <strong className="text-[15px] font-extrabold text-brown-darker">
                        {formatRupiah(row.total)}
                      </strong>
                    </div>
                    <p className="break-words text-[14px] text-brown-dark">
                      {row.itemSummary}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div className="hidden sm:block">
              <Table
                columns={TRANSACTION_COLUMNS}
                data={displayedTransactions}
                rowKey="id"
                emptyMessage={`Belum ada transaksi pada jalur ${selectedChannel}.`}
              />
            </div>
          </Card>
        </>
      )}
    </div>
  );
}
