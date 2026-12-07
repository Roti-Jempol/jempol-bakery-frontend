import { useState } from 'react';
import { ExternalLink, RotateCw } from 'lucide-react';
import { Button } from '../../components/ui';
import LookerEmbed from '../../features/dashboard/LookerEmbed';
import { getLookerEmbedUrl } from '../../features/dashboard/lookerUrl';

/**
 * Halaman Dashboard Admin (/admin) menampilkan analitik penjualan penuh dari Looker Studio.
 */
export default function DashboardPage() {
  const [reloadTrigger, setReloadTrigger] = useState(0);
  const embedUrl = getLookerEmbedUrl();

  return (
    <div className="flex flex-col gap-4">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[26px] font-extrabold sm:text-[30px] md:text-[34px]">
            Dashboard
          </h1>
          <p className="mt-0.5 text-[15px] text-brown-medium">
            Analitik pendapatan dan performa penjualan Jempol Bakery.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setReloadTrigger((prev) => prev + 1)}
          >
            <span className="inline-flex items-center gap-1.5">
              <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
              Muat Ulang
            </span>
          </Button>
          {embedUrl && (
            <Button variant="outline" size="sm" asChild>
              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Layar Penuh</span>
              </a>
            </Button>
          )}
        </div>
      </header>

      <LookerEmbed reloadTrigger={reloadTrigger} />
    </div>
  );
}
