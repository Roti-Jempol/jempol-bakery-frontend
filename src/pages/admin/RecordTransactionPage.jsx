import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  EmptyState,
  Input,
  SegmentedControl,
  Skeleton,
  Stepper,
  Table,
  TableSkeleton,
} from '../../components/ui';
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
    if (!q) return products;
    return products.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
    );
  }, [products, productSearch]);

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
        className="grid grid-cols-1 items-start gap-5 sm:gap-6 min-[961px]:grid-cols-[1.45fr_1fr]"
        onSubmit={handleSave}
        noValidate
      >
        <Card
          padding="lg"
          className="order-2 w-full p-4 sm:p-6 md:p-8 min-[961px]:order-1"
        >
          <div className="flex flex-col gap-5">
            <Input
              label="Tanggal"
              type="date"
              compact
              className="w-full max-w-[220px]"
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

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[17px] font-extrabold">
                  Pilih roti dan jumlahnya
                </h2>
                {totalUnits > 0 && (
                  <span className="rounded-xs bg-honey-pale px-2.5 py-0.5 text-[12.5px] font-bold text-brown-darker">
                    {totalUnits} item dipilih
                  </span>
                )}
              </div>

              {!productsLoading && !productsError && products.length > 0 && (
                <Input
                  id="transaksi-produk-search"
                  compact
                  aria-label="Cari roti untuk transaksi"
                  placeholder="Cari nama roti..."
                  value={productSearch}
                  onChange={(e) => setProductSearch(stripDigits(e.target.value))}
                />
              )}

              {productsLoading && (
                <div
                  className="flex flex-col gap-3"
                  role="status"
                  aria-busy="true"
                >
                  <span className="sr-only">Memuat daftar roti...</span>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="flex flex-col items-start justify-between gap-4 border-b border-cream-border py-3 last:border-b-0 min-[481px]:flex-row min-[481px]:items-center"
                    >
                      <div className="flex items-center gap-3">
                        <Skeleton className="h-[56px] w-[56px] shrink-0 rounded-[9px]" />
                        <div className="flex flex-col gap-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3.5 w-20" />
                        </div>
                      </div>
                      <Skeleton className="h-10 w-[124px] rounded-btn" />
                    </div>
                  ))}
                </div>
              )}

              {!productsLoading && productsError && (
                <div className="flex flex-wrap items-center justify-between gap-3">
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

              {!productsLoading && !productsError && products.length > 0 && filteredProducts.length === 0 && (
                <p className="py-2 text-[14.5px] text-brown-medium">
                  Roti &ldquo;{productSearch}&rdquo; tidak ditemukan.
                </p>
              )}

              {!productsLoading && !productsError && filteredProducts.length > 0 && (
                <div className="flex flex-col">
                  {filteredProducts.map((product, idx) => (
                    <div
                      key={product.id}
                      style={{ animationDelay: `${Math.min(idx, 7) * 40}ms` }}
                      className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-border py-3 last:border-b-0 animate-product-enter motion-reduce:animate-none"
                    >
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <div className="flex h-[50px] w-[50px] shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-honey-light to-honey text-[12px] font-extrabold text-brown-dark sm:h-[56px] sm:w-[56px] sm:text-[13px]">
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
                        <div className="min-w-0">
                          <div className="break-words text-[15px] font-extrabold text-brown-dark sm:text-[16px]">
                            {product.name}
                          </div>
                          <div className="text-[13.5px] text-brown-medium sm:text-[15px]">
                            {formatRupiah(product.price)}
                          </div>
                        </div>
                      </div>

                      <div className="shrink-0">
                        <Stepper
                          value={quantities[product.id] || 0}
                          onChange={(val) => handleQtyChange(product.id, val)}
                          itemLabel={product.name}
                          disabled={isSubmitting}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card
          variant="highlight"
          padding="lg"
          className="order-1 flex flex-col gap-4 p-4 sm:p-6 md:p-8 min-[961px]:order-2 min-[961px]:sticky min-[961px]:top-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-[18px] font-extrabold sm:text-[19px] md:text-[21px]">
              Ringkasan
            </h2>
            <span className="rounded-xs border border-cream-border bg-cream px-2.5 py-0.5 text-[12.5px] font-bold text-brown-dark">
              Jalur: {jalur}
            </span>
          </div>

          <div className="flex flex-col gap-2 border-b border-cream-border pb-4">
            {selectedItems.length === 0 ? (
              <p className="text-[15px] text-brown-medium">
                Belum ada roti yang dipilih.
              </p>
            ) : (
              selectedItems.map(({ product, jumlah }) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between gap-3 text-[15.5px] sm:text-[17px]"
                >
                  <span className="min-w-0 break-words">
                    {jumlah} × {product.name}
                  </span>
                  <strong className="shrink-0">
                    {formatRupiah(product.price * jumlah)}
                  </strong>
                </div>
              ))
            )}
          </div>

          <div className="flex items-baseline justify-between gap-3">
            <span className="text-[19px] font-extrabold">Total</span>
            <strong className="text-[22px] font-extrabold sm:text-[24px] md:text-[28px]">
              {formatRupiah(totalAmount)}
            </strong>
          </div>

          {validationError && (
            <p className="text-[15px] font-bold text-status-error" role="alert">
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

      <Card padding="lg" className="flex flex-col gap-4 p-4 sm:p-6 md:p-8">
        <h2 className="text-[18px] font-extrabold sm:text-[19px] md:text-[21px]">
          Transaksi Hari Ini
        </h2>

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
