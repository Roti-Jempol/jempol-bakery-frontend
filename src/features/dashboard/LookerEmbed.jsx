import { useEffect, useState } from 'react';
import { Button, Card, Chip, Skeleton } from '../../components/ui';
import { getLookerEmbedUrl } from './lookerUrl';
import { cn } from '@/lib/utils';

/**
 * Komponen embed Looker Studio dengan placeholder gradien madu persis seperti acuan original.
 */
export default function LookerEmbed({
  url,
  title = 'Dashboard Penjualan Jempol Bakery',
  reloadTrigger = 0,
}) {
  const embedUrl = getLookerEmbedUrl(url);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [mobileWideMode, setMobileWideMode] = useState(false);

  useEffect(() => {
    if (reloadTrigger > 0) {
      setHasError(false);
      setIsLoaded(false);
    }
  }, [reloadTrigger]);

  if (!embedUrl) {
    return (
      <div
        className="flex min-h-[260px] flex-col items-center justify-center gap-2 rounded-card border-[1.5px] border-cream-border bg-gradient-to-br from-honey-light to-honey p-5 text-center sm:min-h-[280px] sm:p-8"
        role="region"
        aria-label={title}
      >
        <strong className="text-[19px] font-extrabold text-brown-dark">
          Area embed dashboard (hanya terlihat admin)
        </strong>
        <p className="max-w-[520px] text-[15px] text-brown-dark">
          Atur variabel <code>VITE_LOOKER_EMBED_URL</code> pada file <code>.env</code> untuk menampilkan grafik Looker Studio.
        </p>
      </div>
    );
  }

  if (hasError) {
    return (
      <Card padding="lg" className="flex flex-col items-center gap-3 text-center">
        <strong className="text-[19px] font-black text-status-error">
          Grafik Looker Studio gagal dimuat
        </strong>
        <p className="text-[15px] text-brown-medium">
          Periksa koneksi internet atau pastikan URL embed Looker Studio masih aktif dan dapat diakses.
        </p>
        <Button
          variant="primary"
          size="sm"
          onClick={() => {
            setHasError(false);
            setIsLoaded(false);
            setReloadKey((prev) => prev + 1);
          }}
        >
          Muat Ulang Grafik
        </Button>
      </Card>
    );
  }

  return (
    <Card
      padding="none"
      className="flex flex-col overflow-hidden border-[1.5px] border-cream-border bg-cream-card shadow-card-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-cream-border bg-cream px-4 py-2.5 sm:px-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-xs bg-honey-pale px-2.5 py-0.5 text-[12px] font-bold text-brown-darker">
            Looker Studio
          </span>
          <span className="text-[13px] font-semibold text-brown-medium">
            Grafik &amp; filter interaktif terhubung ke laporan penjualan
          </span>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-[9px] border border-[rgba(123,74,42,0.14)] bg-cream-card p-[2px] md:hidden"
          role="group"
          aria-label="Mode tampilan grafik di layar kecil"
        >
          <Chip
            active={!mobileWideMode}
            className="h-[28px] min-h-[28px] rounded-[7px] border-transparent px-2.5 text-[12px]"
            onClick={() => setMobileWideMode(false)}
          >
            Sesuai Layar
          </Chip>
          <Chip
            active={mobileWideMode}
            className="h-[28px] min-h-[28px] rounded-[7px] border-transparent px-2.5 text-[12px]"
            onClick={() => setMobileWideMode(true)}
          >
            Mode Lebar (Geser)
          </Chip>
        </div>
      </div>

      <div className="relative h-[62vh] min-h-[420px] w-full overflow-x-auto bg-cream-card sm:h-[calc(100vh-215px)] sm:min-h-[540px] md:h-[calc(100vh-200px)] md:min-h-[680px] md:overflow-hidden">
        {!isLoaded && (
          <div
            className="absolute inset-0 z-10 flex flex-col justify-between bg-cream-card p-4 sm:p-6"
            role="status"
            aria-busy="true"
          >
            <span className="sr-only">Memuat grafik Looker Studio...</span>
            <div className="flex items-center justify-between gap-4">
              <Skeleton className="h-5 w-40 sm:w-48" />
              <Skeleton className="h-4 w-20 sm:w-28" />
            </div>
            <div className="flex flex-1 items-end gap-3 pt-6 sm:gap-4 sm:pt-8">
              <Skeleton className="h-[38%] flex-1 rounded-t-[10px]" />
              <Skeleton className="h-[62%] flex-1 rounded-t-[10px]" />
              <Skeleton className="h-[48%] flex-1 rounded-t-[10px]" />
              <Skeleton className="h-[82%] flex-1 rounded-t-[10px]" />
              <Skeleton className="h-[56%] flex-1 rounded-t-[10px]" />
              <Skeleton className="hidden h-[74%] flex-1 rounded-t-[10px] sm:block" />
              <Skeleton className="hidden h-[90%] flex-1 rounded-t-[10px] sm:block" />
            </div>
          </div>
        )}
        <div
          className={cn(
            'h-full w-full',
            mobileWideMode && 'min-w-[860px] md:min-w-0'
          )}
        >
          <iframe
            key={`${reloadTrigger}-${reloadKey}`}
            src={embedUrl}
            title={title}
            className="block h-full w-full border-0"
            loading="lazy"
            allowFullScreen
            sandbox="allow-storage-access-by-user-activation allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            onLoad={() => setIsLoaded(true)}
            onError={() => {
              setIsLoaded(true);
              setHasError(true);
            }}
          />
        </div>
      </div>
    </Card>
  );
}
