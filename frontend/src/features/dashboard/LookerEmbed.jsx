import { useState } from 'react';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import styles from './LookerEmbed.module.css';

/**
 * Komponen embed Looker Studio menggunakan iframe dari environment VITE_LOOKER_EMBED_URL.
 * Menampilkan placeholder jika URL belum diisi, dan pesan jelas jika gagal dimuat.
 */
export default function LookerEmbed({
  url,
  title = 'Grafik Pendapatan Looker Studio',
}) {
  const embedUrl = (url ?? import.meta.env.VITE_LOOKER_EMBED_URL ?? '').trim();
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  if (!embedUrl) {
    return (
      <div className={styles.placeholder} role="region" aria-label={title}>
        <strong className={styles.placeholderTitle}>
          Area embed dashboard (hanya terlihat admin)
        </strong>
        <p className={styles.placeholderDesc}>
          Atur variabel <code>VITE_LOOKER_EMBED_URL</code> pada file <code>.env</code> untuk menampilkan grafik Looker Studio.
        </p>
      </div>
    );
  }

  if (hasError) {
    return (
      <Card padding="lg" className={styles.errorCard}>
        <strong className={styles.errorTitle}>Grafik Looker Studio gagal dimuat</strong>
        <p className={styles.errorDesc}>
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
    <div className={styles.frameWrapper}>
      {!isLoaded && (
        <div className={styles.loadingOverlay} aria-live="polite">
          Memuat grafik Looker Studio...
        </div>
      )}
      <iframe
        key={reloadKey}
        src={embedUrl}
        title={title}
        className={styles.iframe}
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
