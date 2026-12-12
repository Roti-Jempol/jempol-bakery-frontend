import { useEffect, useState } from 'react';
import { Button, Card, Skeleton } from '../../components/ui';
import { getLookerEmbedUrl } from './lookerUrl';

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
    <div className="relative h-[64vh] min-h-[400px] w-full overflow-hidden rounded-card border-[1.5px] border-cream-border bg-cream-card shadow-card sm:h-[calc(100vh-185px)] sm:min-h-[520px] md:h-[calc(100vh-165px)] md:min-h-[660px]">
      {!isLoaded && (
        <div
          className="absolute inset-0 flex flex-col justify-between bg-cream-card p-6"
          role="status"
          aria-busy="true"
        >
          <span className="sr-only">Memuat grafik Looker Studio...</span>
          <div className="flex items-center justify-between gap-4">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-28" />
          </div>
          <div className="flex flex-1 items-end gap-4 pt-8">
            <Skeleton className="h-[38%] flex-1 rounded-t-[10px]" />
            <Skeleton className="h-[62%] flex-1 rounded-t-[10px]" />
            <Skeleton className="h-[48%] flex-1 rounded-t-[10px]" />
            <Skeleton className="h-[82%] flex-1 rounded-t-[10px]" />
            <Skeleton className="h-[56%] flex-1 rounded-t-[10px]" />
            <Skeleton className="h-[74%] flex-1 rounded-t-[10px]" />
            <Skeleton className="h-[90%] flex-1 rounded-t-[10px]" />
          </div>
        </div>
      )}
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
  );
}
