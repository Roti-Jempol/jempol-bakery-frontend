import { useCallback, useEffect, useState } from 'react';
import {
  Button,
  Card,
  EmptyState,
  Input,
  SummaryCard,
  SummaryCardsSkeleton,
} from '../../components/ui';
import LookerEmbed from '../../features/dashboard/LookerEmbed';
import { getDashboardSummary } from '../../services/transactionService';
import { formatRupiah, getTodayISO, getYearMonthISO } from '../../utils/format';

/**
 * Halaman Dashboard Admin (/admin).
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
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-stretch justify-between gap-6 min-[961px]:flex-row min-[961px]:items-start">
        <div>
          <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[38px]">
            Dashboard
          </h1>
          <p className="mt-1 text-brown-medium">
            Pendapatan dan penjualan Jempol Bakery.
          </p>
        </div>

        <div className="grid shrink-0 grid-cols-1 gap-3 min-[481px]:grid-cols-[repeat(2,168px)] [&_label]:text-[13px]">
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
        <SummaryCardsSkeleton count={3} label="Memuat ringkasan penjualan..." />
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
          <div className="grid grid-cols-1 gap-5 min-[481px]:grid-cols-2 md:grid-cols-3">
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
              <p className="text-center font-bold text-brown-medium">
                Belum ada transaksi tercatat pada rentang tanggal yang dipilih.
              </p>
            </Card>
          )}
        </>
      )}

      <section className="flex flex-col gap-4" aria-labelledby="looker-heading">
        <h2
          id="looker-heading"
          className="text-[18px] font-extrabold sm:text-[19px] md:text-[21px]"
        >
          Embed Looker Studio · Grafik pendapatan
        </h2>
        <LookerEmbed />
      </section>
    </div>
  );
}
