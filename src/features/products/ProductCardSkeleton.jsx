import { Card, Skeleton } from '../../components/ui';

/**
 * Skeleton kartu produk yang meniru proporsi ProductCard agar tidak terjadi pergeseran tata letak.
 */
export function ProductCardSkeleton() {
  return (
    <Card padding="sm" className="flex h-full flex-col gap-3">
      <Skeleton className="aspect-[4/3] w-full rounded-[14px]" />
      <div className="flex flex-col gap-2 px-1 pb-1">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-1 h-5 w-2/5" />
      </div>
    </Card>
  );
}

/**
 * Grid skeleton produk untuk halaman Beranda dan Katalog.
 */
export function ProductGridSkeleton({
  count = 4,
  label = 'Memuat produk roti...',
}) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
      role="status"
      aria-busy="true"
    >
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }).map((_, idx) => (
        <ProductCardSkeleton key={idx} />
      ))}
    </div>
  );
}

export default ProductCardSkeleton;
