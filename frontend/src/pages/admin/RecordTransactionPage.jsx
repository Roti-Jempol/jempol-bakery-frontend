import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Button,
  Card,
  EmptyState,
  Input,
  SegmentedControl,
  Stepper,
  Table,
  Toast,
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
} from '../../utils/format';
import styles from './RecordTransactionPage.module.css';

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
 * Halaman Catat Transaksi (/admin/transaksi) sesuai acuan 04-catat-transaksi.
 * Tidak mencakup pencatatan pengeluaran.
 */
export default function RecordTransactionPage() {
  const todayISO = getTodayISO();
  const [tanggal, setTanggal] = useState(todayISO);
  const [jalur, setJalur] = useState('Toko');
  const [quantities, setQuantities] = useState({});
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

  const [toast, setToast] = useState({
    visible: false,
    type: 'success',
    message: '',
  });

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
      setToast({
        visible: true,
        type: 'success',
        message: 'Transaksi berhasil disimpan.',
      });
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
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Catat Transaksi</h1>
        <p className={styles.subtitle}>Pilih jalur, pilih roti, lalu simpan.</p>
      </header>

      <form className={styles.mainGrid} onSubmit={handleSave} noValidate>
        <Card padding="lg" className={styles.leftCard}>
          <div className={styles.formStack}>
            <Input
              label="Tanggal"
              type="date"
              compact
              className={styles.dateInput}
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

            <div className={styles.productSection}>
              <h2 className={styles.sectionLabel}>Pilih roti dan jumlahnya</h2>

              {productsLoading && (
                <p className={styles.stateText}>Memuat daftar roti...</p>
              )}

              {!productsLoading && productsError && (
                <div className={styles.inlineErrorBox}>
                  <p className={styles.errorText}>{productsError}</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={refetchProducts}
                  >
                    Coba Lagi
                  </Button>
                </div>
              )}

              {!productsLoading && !productsError && products.length === 0 && (
                <p className={styles.stateText}>
                  Belum ada roti di katalog. Tambahkan produk terlebih dahulu.
                </p>
              )}

              {!productsLoading && !productsError && products.length > 0 && (
                <div className={styles.productList}>
                  {products.map((product) => (
                    <div key={product.id} className={styles.productRow}>
                      <div className={styles.productInfo}>
                        <div className={styles.thumb}>
                          {product.imageUrl ? (
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className={styles.thumbImg}
                            />
                          ) : (
                            <span>Foto</span>
                          )}
                        </div>
                        <div>
                          <div className={styles.productName}>{product.name}</div>
                          <div className={styles.productPrice}>
                            {formatRupiah(product.price)}
                          </div>
                        </div>
                      </div>

                      <Stepper
                        value={quantities[product.id] || 0}
                        onChange={(val) => handleQtyChange(product.id, val)}
                        itemLabel={product.name}
                        disabled={isSubmitting}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>

        <Card variant="highlight" padding="lg" className={styles.summaryCard}>
          <h2 className={styles.summaryTitle}>Ringkasan</h2>

          <div className={styles.summaryItems}>
            {selectedItems.length === 0 ? (
              <p className={styles.emptySummary}>
                Belum ada roti yang dipilih.
              </p>
            ) : (
              selectedItems.map(({ product, jumlah }) => (
                <div key={product.id} className={styles.summaryRow}>
                  <span>
                    {jumlah} × {product.name}
                  </span>
                  <strong>{formatRupiah(product.price * jumlah)}</strong>
                </div>
              ))
            )}
          </div>

          <div className={styles.totalRow}>
            <span className={styles.totalLabel}>Total</span>
            <strong className={styles.totalValue}>
              {formatRupiah(totalAmount)}
            </strong>
          </div>

          {validationError && (
            <p className={styles.errorText} role="alert">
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

      <Card padding="lg" className={styles.historyCard}>
        <h2 className={styles.historyTitle}>Transaksi Hari Ini</h2>

        {trxLoading && (
          <p className={styles.stateText}>Memuat transaksi...</p>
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
          <Table
            columns={TODAY_COLUMNS}
            data={todayTransactions}
            rowKey="id"
            emptyMessage={`Belum ada transaksi pada ${formatTanggal(tanggal)}.`}
          />
        )}
      </Card>

      <Toast
        isVisible={toast.visible}
        type={toast.type}
        message={toast.message}
        onClose={() => setToast((prev) => ({ ...prev, visible: false }))}
      />
    </div>
  );
}
