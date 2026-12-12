import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  Button,
  Card,
  Chip,
  ConfirmDialog,
  EmptyState,
  Input,
  Table,
  TableSkeleton,
} from '../../components/ui';
import ProductFormModal from '../../features/products/ProductFormModal';
import { useProducts } from '../../features/products/useProducts';
import {
  createProduct,
  deleteProduct,
  filterProducts,
  PRODUCT_CATEGORIES,
  updateProduct,
} from '../../features/products/productService';
import { formatRupiah, stripDigits } from '../../utils/format';

/**
 * Halaman Kelola Produk (/admin/produk).
 */
export default function ManageProductsPage() {
  const { products, isLoading, error, refetch } = useProducts();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [formModalState, setFormModalState] = useState({
    isOpen: false,
    product: null,
  });
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isMutating, setIsMutating] = useState(false);

  const filteredProducts = useMemo(
    () => filterProducts(products, { searchQuery, category: selectedCategory }),
    [products, searchQuery, selectedCategory]
  );

  const handleOpenAdd = () => {
    setFormModalState({ isOpen: true, product: null });
  };

  const handleOpenEdit = (product) => {
    setFormModalState({ isOpen: true, product });
  };

  const handleCloseForm = () => {
    if (isMutating) return;
    setFormModalState({ isOpen: false, product: null });
  };

  const handleSubmitProduct = async (formData) => {
    setIsMutating(true);
    try {
      if (formModalState.product) {
        await updateProduct(formModalState.product.id, formData);
        toast.success('Produk berhasil diperbarui.');
      } else {
        await createProduct(formData);
        toast.success('Produk baru berhasil ditambahkan.');
      }
      setFormModalState({ isOpen: false, product: null });
      await refetch();
    } finally {
      setIsMutating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsMutating(true);
    try {
      await deleteProduct(deleteTarget.id);
      toast.success(`${deleteTarget.name} berhasil dihapus.`);
      setDeleteTarget(null);
      await refetch();
    } catch (err) {
      toast.error(
        err?.friendlyMessage || 'Gagal menghapus produk. Silakan coba lagi.'
      );
    } finally {
      setIsMutating(false);
    }
  };

  const columns = [
    {
      key: 'imageUrl',
      label: 'FOTO',
      render: (row) => (
        <div className="flex h-[52px] w-[52px] items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-honey-light to-honey text-[13px] font-extrabold text-brown-dark">
          {row.imageUrl ? (
            <img
              src={row.imageUrl}
              alt={row.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <span>Foto</span>
          )}
        </div>
      ),
    },
    {
      key: 'name',
      label: 'NAMA',
      render: (row) => <strong className="font-bold">{row.name}</strong>,
    },
    { key: 'category', label: 'KATEGORI' },
    {
      key: 'price',
      label: 'HARGA',
      render: (row) => formatRupiah(row.price),
    },
    {
      key: 'actions',
      label: 'AKSI',
      align: 'right',
      render: (row) => (
        <div className="inline-flex items-center justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleOpenEdit(row)}
          >
            Ubah
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => setDeleteTarget(row)}
          >
            Hapus
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col items-start justify-between gap-4 md:flex-row">
        <div>
          <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[38px]">
            Kelola Produk
          </h1>
          <p className="mt-1 text-brown-medium">
            Perubahan langsung tampil di katalog.
          </p>
        </div>
        <Button variant="primary" onClick={handleOpenAdd}>
          + Tambah Produk
        </Button>
      </header>

      <div className="flex flex-col items-stretch justify-between gap-4 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <Input
            id="admin-produk-search"
            compact
            aria-label="Cari roti"
            placeholder="Cari roti..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(stripDigits(e.target.value))}
          />
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter kategori"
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

      {isLoading && (
        <TableSkeleton
          rows={6}
          columns={5}
          hasThumb
          label="Memuat daftar produk..."
        />
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat produk"
          description={error}
          action={
            <Button variant="primary" onClick={refetch}>
              Coba Lagi
            </Button>
          }
        />
      )}

      {!isLoading && !error && filteredProducts.length === 0 && (
        <EmptyState
          badge="0"
          title={products.length === 0 ? 'Belum ada produk' : 'Produk tidak ditemukan'}
          description={
            products.length === 0
              ? 'Tambahkan produk roti pertama dengan tombol + Tambah Produk.'
              : 'Coba kata kunci lain atau ubah filter kategori.'
          }
          action={
            products.length === 0 ? (
              <Button variant="primary" onClick={handleOpenAdd}>
                + Tambah Produk
              </Button>
            ) : (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Semua');
                }}
              >
                Tampilkan Semua
              </Button>
            )
          }
        />
      )}

      {!isLoading && !error && filteredProducts.length > 0 && (
        <>
          <div className="flex flex-col gap-3 sm:hidden">
            {filteredProducts.map((row) => (
              <Card key={row.id} padding="sm" className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-[56px] w-[56px] shrink-0 items-center justify-center overflow-hidden rounded-[9px] bg-gradient-to-br from-honey-light to-honey text-[12px] font-extrabold text-brown-dark">
                    {row.imageUrl ? (
                      <img
                        src={row.imageUrl}
                        alt={row.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>Foto</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="break-words text-[16px] font-extrabold text-brown-darker">
                      {row.name}
                    </h2>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[13.5px]">
                      <span className="rounded-xs bg-honey-pale px-2 py-0.5 text-[12px] font-bold text-brown-darker">
                        {row.category}
                      </span>
                      <strong className="font-extrabold text-brown-dark">
                        {formatRupiah(row.price)}
                      </strong>
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 border-t border-cream-border pt-2.5">
                  <Button
                    variant="outline"
                    size="sm"
                    fullWidth
                    onClick={() => handleOpenEdit(row)}
                  >
                    Ubah
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    fullWidth
                    onClick={() => setDeleteTarget(row)}
                  >
                    Hapus
                  </Button>
                </div>
              </Card>
            ))}
          </div>

          <Card padding="sm" className="hidden sm:block">
            <Table columns={columns} data={filteredProducts} rowKey="id" />
          </Card>
        </>
      )}

      <ProductFormModal
        isOpen={formModalState.isOpen}
        onClose={handleCloseForm}
        onSubmit={handleSubmitProduct}
        initialProduct={formModalState.product}
        isSubmitting={isMutating}
      />

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !isMutating && setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Hapus Produk?"
        message={`Yakin menghapus ${deleteTarget?.name || 'produk ini'}? Tindakan ini tidak bisa dibatalkan.`}
        confirmLabel="Hapus"
        cancelLabel="Batal"
        confirmVariant="danger"
        isLoading={isMutating}
      />
    </div>
  );
}
