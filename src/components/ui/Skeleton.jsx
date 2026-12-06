import Card from './Card';
import { cn } from '@/lib/utils';

/**
 * Blok placeholder shimmer bergaya shadcn/ui selaras dengan palet hangat Jempol Bakery.
 */
export default function Skeleton({ className = '', ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-[10px] bg-gradient-to-r from-cream-dark via-honey-pale to-cream-dark bg-[length:200%_100%] animate-shimmer motion-reduce:animate-none motion-reduce:bg-cream-dark',
        className
      )}
      {...props}
    />
  );
}

/**
 * Skeleton grid untuk kartu ringkasan angka (Dashboard, Rekap Bulanan, Rekap Harian).
 */
export function SummaryCardsSkeleton({
  count = 3,
  label = 'Memuat ringkasan...',
  className = '',
}) {
  const statusProps = label ? { role: 'status', 'aria-busy': 'true' } : {};

  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-5 min-[481px]:grid-cols-2 md:grid-cols-3',
        className
      )}
      {...statusProps}
    >
      {label && <span className="sr-only">{label}</span>}
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} padding="md" className="flex flex-col gap-3">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-8 w-40" />
        </Card>
      ))}
    </div>
  );
}

/**
 * Skeleton tabel untuk daftar produk, rekap harian, dan transaksi.
 */
export function TableSkeleton({
  rows = 5,
  columns = 4,
  hasThumb = false,
  inCard = true,
  label = 'Memuat data tabel...',
  className = '',
}) {
  const statusProps = label ? { role: 'status', 'aria-busy': 'true' } : {};

  const content = (
    <div className={cn('w-full overflow-x-auto', className)} {...statusProps}>
      {label && <span className="sr-only">{label}</span>}
      <div className="min-w-[540px]">
        <div
          className="grid gap-4 border-b border-cream-border px-4 py-3"
          style={{
            gridTemplateColumns: hasThumb
              ? `76px repeat(${Math.max(1, columns - 1)}, minmax(0, 1fr))`
              : `repeat(${columns}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: columns }).map((_, colIdx) => (
            <Skeleton key={colIdx} className="h-3.5 w-20" />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, rowIdx) => {
          const isLast = rowIdx === rows - 1;
          return (
            <div
              key={rowIdx}
              className={cn(
                'grid items-center gap-4 p-4',
                !isLast && 'border-b border-cream-border'
              )}
              style={{
                gridTemplateColumns: hasThumb
                  ? `76px repeat(${Math.max(1, columns - 1)}, minmax(0, 1fr))`
                  : `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {Array.from({ length: columns }).map((__, colIdx) => {
                if (hasThumb && colIdx === 0) {
                  return (
                    <Skeleton
                      key={colIdx}
                      className="h-[52px] w-[52px] rounded-[9px]"
                    />
                  );
                }
                const widthClass =
                  colIdx === columns - 1
                    ? 'ml-auto h-5 w-24'
                    : colIdx === 0
                      ? 'h-5 w-28'
                      : 'h-5 w-32';
                return <Skeleton key={colIdx} className={widthClass} />;
              })}
            </div>
          );
        })}
      </div>
    </div>
  );

  if (inCard) {
    return <Card padding="sm">{content}</Card>;
  }

  return content;
}
