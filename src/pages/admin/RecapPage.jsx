import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Select,
  SummaryCard,
  SummaryCardsSkeleton,
  Table,
  TableSkeleton,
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
    <div className="flex w-full flex-col gap-1 sm:w-auto">
      {label && (
        <span className="text-[12px] font-bold text-brown-medium">
          {label}
        </span>
      )}
      <div className="flex w-full gap-2 sm:w-auto">
        <div className="min-w-0 flex-1 sm:w-[132px] sm:flex-none">
          <Select
            aria-label={`${label || 'Pilih'} bulan`}
            compact
            value={month}
            options={MONTH_OPTIONS}
            onChange={(e) => onChange(`${year}-${e.target.value}`)}
          />
        </div>
        <div className="w-[88px] shrink-0">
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
      toast.success('File PDF rekap berhasil diunduh.');
    } catch (err) {
      toast.error(
        err?.friendlyMessage || 'Gagal mengekspor PDF. Silakan coba lagi.'
      );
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
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-stretch gap-4">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[38px]">
              Rekap Transaksi
            </h1>
            <p className="mt-1 text-brown-medium">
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

        <div className="flex w-full max-w-full flex-wrap items-stretch gap-3 rounded-[12px] border border-[rgba(123,74,42,0.16)] bg-cream-card p-3 shadow-card-sm sm:gap-4 sm:px-4 sm:py-3 md:w-fit md:items-end">
          <div
            className="inline-flex items-center gap-1 rounded-[10px] border border-[rgba(123,74,42,0.14)] bg-cream p-[3px]"
            role="group"
            aria-label="Mode filter rekap"
          >
            <Chip
              active={filterMode === 'bulan'}
              className="h-[30px] min-h-[30px] rounded-[7px] border-transparent px-3 text-[13px]"
              onClick={() => setFilterMode('bulan')}
            >
              Satu bulan
            </Chip>
            <Chip
              active={filterMode === 'rentang'}
              className="h-[30px] min-h-[30px] rounded-[7px] border-transparent px-3 text-[13px]"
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
        <p
          className="rounded-[9px] border border-[rgba(180,60,50,0.32)] bg-status-error-bg px-[14px] py-[10px] text-[13.5px] font-bold text-status-error"
          role="alert"
        >
          {rangeError}
        </p>
      )}

      {isLoading && (
        <div className="flex flex-col gap-6" role="status" aria-busy="true">
          <span className="sr-only">Memuat rekap transaksi...</span>
          <SummaryCardsSkeleton count={3} label="" />
          <TableSkeleton rows={5} columns={5} label="" />
        </div>
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat rekap"
          description={error}
          action={
            <Button
              variant="primary"
              onClick={() =>
                loadRecap(filterMode, selectedMonth, startMonth, endMonth)
              }
            >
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
          <div className="grid grid-cols-1 gap-5 min-[481px]:grid-cols-2 md:grid-cols-3">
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

          <div className="flex flex-col gap-3 sm:hidden">
            {recap.days.map((row) => (
              <Card key={row.tanggal} padding="sm" className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[16px] font-extrabold text-brown-darker">
                      {formatTanggal(row.tanggal, { shortMonth: true })}
                    </p>
                    <p className="mt-0.5 text-[13.5px] text-brown-medium">
                      {row.jumlahTransaksi} transaksi &middot; {row.rotiTerjual} roti terjual
                    </p>
                  </div>
                  <strong className="text-[16px] font-extrabold text-brown-darker">
                    {formatRupiah(row.pendapatan)}
                  </strong>
                </div>
                <Link to={`/admin/rekap/${row.tanggal}`} className="w-full">
                  <Button variant="outline" size="sm" fullWidth>
                    Lihat Detail
                  </Button>
                </Link>
              </Card>
            ))}
          </div>

          <Card padding="sm" className="hidden sm:block">
            <Table columns={columns} data={recap.days} rowKey="tanggal" />
          </Card>

          <p className="text-[15px] text-brown-medium">
            Ekspor PDF mengikuti filter yang dipilih: satu bulan, atau rentang bulan. Hari tanpa transaksi tidak ditampilkan.
          </p>
        </>
      )}
    </div>
  );
}
