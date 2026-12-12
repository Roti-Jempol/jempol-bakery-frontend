import { Card, Skeleton } from '../../components/ui';

/**
 * Skeleton kartu produk yang meniru proporsi ProductCard agar tidak terjadi pergeseran tata letak.
 */
export function ProductCardSkeleton() {
  return (
    <Card padding="sm" className="flex h-full flex-col gap-2 p-2.5 sm:gap-3 sm:p-4">
      <Skeleton className="aspect-[4/3] w-full rounded-[10px] sm:rounded-[14px]" />
      <div className="flex flex-col gap-1.5 px-0.5 pb-0.5 sm:gap-2 sm:px-1 sm:pb-1">
        <Skeleton className="h-4 w-3/4 sm:h-5" />
        <Skeleton className="h-3.5 w-1/2 sm:h-4" />
        <Skeleton className="mt-0.5 h-4 w-2/5 sm:mt-1 sm:h-5" />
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
      className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4"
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
