import { useCallback, useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  Input,
  SegmentedControl,
  Skeleton,
  Stepper,
  Table,
  TableSkeleton,
} from '../../components/ui';
import { PRODUCT_CATEGORIES } from '../../features/products/productService';
import { useProducts } from '../../features/products/useProducts';
import {
  createTransaction,
  getTransactionsByDate,
} from '../../services/transactionService';
import {
  formatRupiah,
  formatTanggal,
  getTodayISO,
  stripDigits,
} from '../../utils/format';
import { cn } from '@/lib/utils';

const CHANNEL_OPTIONS = ['Toko', 'Mobil', 'Online'];

const TODAY_COLUMNS = [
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
 * Halaman Catat Transaksi (/admin/transaksi).
 */
export default function RecordTransactionPage() {
  const todayISO = getTodayISO();
  const [tanggal, setTanggal] = useState(todayISO);
  const [jalur, setJalur] = useState('Toko');
  const [quantities, setQuantities] = useState({});
  const [productSearch, setProductSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [validationError, setValidationError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    products,
    isLoading: productsLoading,
    error: productsError,
    refetch: refetchProducts,
  } = useProducts();

  const [todayTransactions, setTodayTransactions] = useState([]);
  const [trxLoading, setTrxLoading] = useState(true);
  const [trxError, setTrxError] = useState('');

  const loadTransactions = useCallback(async (targetDate) => {
    setTrxLoading(true);
    setTrxError('');
    try {
      const list = await getTransactionsByDate(targetDate);
      setTodayTransactions(list);
    } catch (err) {
      setTrxError(
        err?.friendlyMessage || 'Gagal memuat transaksi hari ini.'
      );
    } finally {
      setTrxLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTransactions(tanggal);
  }, [tanggal, loadTransactions]);

  const selectedItems = useMemo(() => {
    return products
      .map((product) => ({
        product,
        jumlah: Number(quantities[product.id] || 0),
      }))
      .filter((entry) => entry.jumlah > 0);
  }, [products, quantities]);

  const totalAmount = useMemo(() => {
    return selectedItems.reduce(
      (sum, entry) => sum + entry.product.price * entry.jumlah,
      0
    );
  }, [selectedItems]);

  const totalUnits = useMemo(
    () => selectedItems.reduce((sum, entry) => sum + entry.jumlah, 0),
    [selectedItems]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((item) => {
      const matchesCategory =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [products, productSearch, selectedCategory]);

  const todayTotalRevenue = useMemo(
    () =>
      todayTransactions.reduce(
        (sum, row) => sum + (Number(row.total) || 0),
        0
      ),
    [todayTransactions]
  );

  const handleQtyChange = (productId, nextValue) => {
    const safeValue = Math.max(0, Math.floor(Number(nextValue) || 0));
    setQuantities((prev) => ({
      ...prev,
      [productId]: safeValue,
    }));
    if (validationError) setValidationError('');
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setValidationError('');

    if (!tanggal) {
      setValidationError('Tanggal transaksi wajib dipilih.');
      return;
    }

    if (!CHANNEL_OPTIONS.includes(jalur)) {
      setValidationError('Jalur penjualan wajib dipilih.');
      return;
    }

    const validItems = selectedItems.filter(
      (entry) => Number.isInteger(entry.jumlah) && entry.jumlah > 0
    );

    if (validItems.length === 0) {
      setValidationError('Jumlah harus lebih dari 0 dan berupa angka.');
      return;
    }

    setIsSubmitting(true);
    try {
      await createTransaction({
        tanggal,
        jalur,
        items: validItems.map((entry) => ({
          produk_id: entry.product.id,
          jumlah: entry.jumlah,
        })),
      });

      setQuantities({});
      toast.success('Transaksi berhasil disimpan.');
      await loadTransactions(tanggal);
    } catch (err) {
      setValidationError(
        err?.friendlyMessage || 'Gagal menyimpan transaksi. Silakan coba lagi.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const dateHelperText =
    tanggal === todayISO
      ? `Hari ini, ${formatTanggal(tanggal)}`
      : formatTanggal(tanggal);

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[38px]">
          Catat Transaksi
        </h1>
        <p className="text-brown-medium">
          Pilih jalur, pilih roti, lalu simpan.
        </p>
      </header>

      <form
        className="grid grid-cols-1 items-start gap-5 sm:gap-6 min-[961px]:grid-cols-[1.5fr_1fr]"
        onSubmit={handleSave}
        noValidate
      >
        <Card
          padding="lg"
          className="order-2 w-full p-4 sm:p-6 min-[961px]:order-1"
        >
          <div className="flex flex-col gap-5">
            <div className="grid grid-cols-1 items-start gap-4 border-b border-cream-border pb-5 sm:grid-cols-[210px_1fr]">
              <Input
                label="Tanggal"
                type="date"
                compact
                className="w-full"
                value={tanggal}
                helper={dateHelperText}
                onChange={(e) => setTanggal(e.target.value)}
              />

              <SegmentedControl
                label="Jalur penjualan"
                options={CHANNEL_OPTIONS}
                value={jalur}
                onChange={(val) => {
                  setJalur(val);
                  if (validationError) setValidationError('');
                }}
              />
            </div>

            <div className="flex flex-col gap-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[17px] font-extrabold text-brown-darker sm:text-[18px]">
                  Pilih roti
                </h2>
                <span className="text-[13px] font-bold text-brown-medium">
                  {totalUnits > 0
                    ? `${totalUnits} item dipilih`
                    : `${products.length} menu tersedia`}
                </span>
              </div>

              {!productsLoading && !productsError && products.length > 0 && (
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0 flex-1">
                    <Input
                      id="transaksi-produk-search"
                      compact
                      aria-label="Cari roti untuk transaksi"
                      placeholder="Cari nama roti..."
                      value={productSearch}
                      onChange={(e) =>
                        setProductSearch(stripDigits(e.target.value))
                      }
                    />
                  </div>
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="group"
                    aria-label="Filter kategori roti"
                  >
                    {PRODUCT_CATEGORIES.map((category) => (
                      <Chip
                        key={category}
                        active={selectedCategory === category}
                        onClick={() => setSelectedCategory(category)}
                      >
                        {category}
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {productsLoading && (
                <div
                  className="grid grid-cols-1 gap-3 sm:grid-cols-2"
                  role="status"
                  aria-busy="true"
                >
                  <span className="sr-only">Memuat daftar roti...</span>
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col gap-3 rounded-card border border-cream-border bg-cream p-3"
                    >
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-[50px] w-[50px] shrink-0 rounded-[9px]" />
                        <div className="flex flex-1 flex-col gap-2">
                          <Skeleton className="h-4 w-3/4" />
                          <Skeleton className="h-3.5 w-1/2" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between border-t border-cream-border/70 pt-2.5">
                        <Skeleton className="h-3.5 w-16" />
                        <Skeleton className="h-9 w-[112px] rounded-btn" />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {!productsLoading && productsError && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-cream-border bg-cream p-4">
                  <p className="text-[15px] font-bold text-status-error">
                    {productsError}
                  </p>
                  <Button variant="outline" size="sm" onClick={refetchProducts}>
                    Coba Lagi
                  </Button>
                </div>
              )}

              {!productsLoading && !productsError && products.length === 0 && (
                <p className="font-bold text-brown-medium">
                  Belum ada roti di katalog. Tambahkan produk terlebih dahulu.
                </p>
              )}

              {!productsLoading &&
                !productsError &&
                products.length > 0 &&
                filteredProducts.length === 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-cream-border bg-cream px-4 py-5">
                    <p className="text-[14.5px] text-brown-medium">
                      Roti yang sesuai filter tidak ditemukan.
                    </p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setProductSearch('');
                        setSelectedCategory('Semua');
                      }}
                    >
                      Tampilkan Semua
                    </Button>
                  </div>
                )}

              {!productsLoading && !productsError && filteredProducts.length > 0 && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {filteredProducts.map((product, idx) => {
                    const qty = Number(quantities[product.id] || 0);
                    const isPicked = qty > 0;
                    return (
                      <div
                        key={product.id}
                        style={{ animationDelay: `${Math.min(idx, 7) * 35}ms` }}
                        className={cn(
                          'flex flex-col justify-between gap-3 rounded-card border p-3 transition-all duration-150 animate-product-enter motion-reduce:animate-none',
                          isPicked
                            ? 'border-brown-dark bg-honey-pale/55 shadow-card-sm'
                            : 'border-cream-border bg-cream hover:border-honey-border'
                        )}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="flex h-[52px] w-[52px] shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-honey-light to-honey text-[12px] font-extrabold text-brown-dark">
                            {product.imageUrl ? (
                              <img
                                src={product.imageUrl}
                                alt={product.name}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <span>Foto</span>
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="line-clamp-2 break-words text-[15px] font-extrabold leading-[1.3] text-brown-darker">
                              {product.name}
                            </div>
                            <div className="mt-0.5 text-[14px] font-bold text-brown-medium">
                              {formatRupiah(product.price)}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 border-t border-cream-border/80 pt-2.5">
                          <span
                            className={cn(
                              'text-[12.5px] font-bold',
                              isPicked ? 'text-brown-darker' : 'text-brown-medium'
                            )}
                          >
                            {isPicked
                              ? formatRupiah(product.price * qty)
                              : product.category}
                          </span>
                          <Stepper
                            value={qty}
                            onChange={(val) => handleQtyChange(product.id, val)}
                            itemLabel={product.name}
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card
          variant="highlight"
          padding="lg"
          className="order-1 flex flex-col gap-4 p-4 sm:p-6 min-[961px]:order-2 min-[961px]:sticky min-[961px]:top-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[18px] font-extrabold text-brown-darker sm:text-[20px]">
              Ringkasan
            </h2>
            {selectedItems.length > 0 && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setQuantities({});
                  if (validationError) setValidationError('');
                }}
                className="rounded-xs px-2 py-1 text-[13px] font-bold text-brown-medium transition-colors hover:bg-cream hover:text-brown-darker disabled:opacity-50 cursor-pointer"
              >
                Kosongkan
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 rounded-input border border-cream-border bg-cream/90 px-3 py-2 text-[13px]">
            <div>
              <span className="text-brown-medium">Tanggal</span>
              <p className="font-extrabold text-brown-darker">
                {formatTanggal(tanggal, { shortMonth: true })}
              </p>
            </div>
            <div>
              <span className="text-brown-medium">Jalur</span>
              <p className="font-extrabold text-brown-darker">{jalur}</p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 border-b border-cream-border pb-4">
            {selectedItems.length === 0 ? (
              <p className="py-1 text-[14.5px] leading-[1.5] text-brown-medium">
                Belum ada roti dipilih. Gunakan tombol + pada daftar roti untuk menambahkan.
              </p>
            ) : (
              selectedItems.map(({ product, jumlah }) => (
                <div
                  key={product.id}
                  className="flex items-start justify-between gap-2.5 rounded-input border border-cream-border/80 bg-cream-card/85 px-3 py-2"
                >
                  <div className="min-w-0 flex-1">
                    <p className="break-words text-[14.5px] font-extrabold text-brown-darker">
                      {product.name}
                    </p>
                    <p className="text-[12.5px] font-semibold text-brown-medium">
                      {jumlah} × {formatRupiah(product.price)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <strong className="text-[14.5px] font-extrabold text-brown-darker">
                      {formatRupiah(product.price * jumlah)}
                    </strong>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      aria-label={`Hapus ${product.name} dari ringkasan`}
                      onClick={() => handleQtyChange(product.id, 0)}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-xs text-brown-medium transition-colors hover:bg-honey-pale hover:text-status-error disabled:opacity-40 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[16px] font-extrabold text-brown-dark sm:text-[18px]">
              Total{totalUnits > 0 ? ` (${totalUnits} roti)` : ''}
            </span>
            <strong className="text-[22px] font-extrabold text-brown-darker sm:text-[26px]">
              {formatRupiah(totalAmount)}
            </strong>
          </div>

          {validationError && (
            <p className="text-[14.5px] font-bold text-status-error" role="alert">
              {validationError}
            </p>
          )}

          <Button
            type="submit"
            variant="dark"
            fullWidth
            loading={isSubmitting}
            disabled={productsLoading}
          >
            {isSubmitting ? 'Menyimpan...' : 'Simpan Transaksi'}
          </Button>
        </Card>
      </form>

      <Card padding="lg" className="flex flex-col gap-4 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[18px] font-extrabold text-brown-darker sm:text-[20px]">
              Transaksi Hari Ini
            </h2>
            <p className="text-[13.5px] text-brown-medium">
              {formatTanggal(tanggal)}
            </p>
          </div>
          {!trxLoading && !trxError && todayTransactions.length > 0 && (
            <span className="rounded-xs bg-honey-pale px-3 py-1 text-[13px] font-extrabold text-brown-darker">
              {todayTransactions.length} transaksi &middot;{' '}
              {formatRupiah(todayTotalRevenue)}
            </span>
          )}
        </div>

        {trxLoading && (
          <TableSkeleton
            rows={4}
            columns={4}
            inCard={false}
            label="Memuat transaksi..."
          />
        )}

        {!trxLoading && trxError && (
          <EmptyState
            inCard={false}
            badge="!"
            title="Gagal memuat transaksi"
            description={trxError}
            action={
              <Button
                variant="primary"
                size="sm"
                onClick={() => loadTransactions(tanggal)}
              >
                Coba Lagi
              </Button>
            }
          />
        )}

        {!trxLoading && !trxError && (
          <>
            <div className="flex flex-col gap-3 sm:hidden">
              {todayTransactions.length === 0 ? (
                <p className="py-4 text-center text-[14.5px] text-brown-medium">
                  Belum ada transaksi pada {formatTanggal(tanggal)}.
                </p>
              ) : (
                todayTransactions.map((row) => (
                  <div
                    key={row.id}
                    className="flex flex-col gap-1.5 rounded-card border border-cream-border bg-cream px-3.5 py-3"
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
                      <strong className="text-[15.5px] font-extrabold text-brown-darker">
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
                columns={TODAY_COLUMNS}
                data={todayTransactions}
                rowKey="id"
                emptyMessage={`Belum ada transaksi pada ${formatTanggal(tanggal)}.`}
              />
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
