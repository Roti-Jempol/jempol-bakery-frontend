import { Link } from 'react-router-dom';
import { ArrowRight, Clock, MapPin } from 'lucide-react';
import {
  berandaRoti1Img,
  berandaRoti2Img,
  berandaRoti3Img,
  ilustrasiKeranjangRotiImg,
  ilustrasiRotiMelayangImg,
  rotiAbonImg,
  rotiCokelatImg,
  rotiKejuImg,
  rotiSosisImg,
} from '../../assets';
import { Button, Card, EmptyState, Skeleton } from '../../components/ui';
import ProductCard from '../../features/products/ProductCard';
import { ProductGridSkeleton } from '../../features/products/ProductCardSkeleton';
import { useChat } from '../../features/chatbot/useChat';
import { useProducts } from '../../features/products/useProducts';
import { cn } from '@/lib/utils';

const CATEGORY_TILES = [
  {
    label: 'Semua Roti',
    category: 'Semua',
    description: 'Cokelat, keju, abon, sosis, kelapa, kopi, hingga donat gula.',
    cta: 'Lihat semua varian',
    mosaic: [rotiCokelatImg, rotiSosisImg, rotiKejuImg],
    fallbackImage: berandaRoti1Img,
  },
  {
    label: 'Roti Manis',
    category: 'Manis',
    description: 'Isian cokelat lumer, keju parut, susu, kelapa manis, pisang & kopi.',
    cta: 'Intip pilihan manis',
    fallbackImage: rotiCokelatImg,
  },
  {
    label: 'Roti Asin',
    category: 'Asin',
    description: 'Gurih mengenyangkan dengan abon sapi melimpah dan sosis panggang.',
    cta: 'Intip pilihan asin',
    fallbackImage: rotiAbonImg,
  },
];

function pickCategoryImages(products, preferredExcludeIds = new Set()) {
  const withPhoto = products.filter((item) => Boolean(item.imageUrl));
  const usedUrls = new Set();

  const pickFrom = (pool) => {
    const chosen =
      pool.find(
        (item) => !usedUrls.has(item.imageUrl) && !preferredExcludeIds.has(item.id)
      ) ||
      pool.find((item) => !usedUrls.has(item.imageUrl)) ||
      pool[0];

    if (!chosen) return '';
    usedUrls.add(chosen.imageUrl);
    return chosen.imageUrl;
  };

  const semuaPool = [];
  for (const item of withPhoto) {
    if (!semuaPool.includes(item.imageUrl)) {
      semuaPool.push(item.imageUrl);
      if (semuaPool.length === 3) break;
    }
  }

  return {
    Manis: pickFrom(withPhoto.filter((item) => item.category === 'Manis')),
    Asin: pickFrom(withPhoto.filter((item) => item.category === 'Asin')),
    Semua: pickFrom(withPhoto),
    SemuaMosaic: semuaPool,
  };
}

const ABOUT_PHOTOS = [
  {
    src: berandaRoti2Img,
    alt: 'Mobil roti keliling Jempol Bakery di Samarinda',
  },
  {
    src: berandaRoti3Img,
    alt: 'Roti Jempol Bakery yang sudah dikemas dalam nampan',
  },
];

const STORE_LOCATIONS = [
  {
    name: 'Cabang 1',
    hours: '09.00 – 21.00 WITA',
    address: 'Jln. Gunung Lingai (dekat Kantor Kelurahan Gn. Lingai)',
    featured: true,
  },
  {
    name: 'Cabang 2',
    hours: '06.30 – 21.00 WITA',
    address: 'Jln. Mas Penghulu (arah ke Masjid Tua Samarinda, Mangkupalas)',
    featured: true,
  },
  {
    name: 'Mobil Jempol',
    hours: '07.00 – 09.00 WITA',
    address: "Samping kiri Masjid Al Ma'ruf Vorvoo (depan Mall Lembuswana)",
  },
  {
    name: 'Outlet Jempol',
    hours: '11.00 – 20.00 WITA',
    address: 'Jln. Wijaya Kusuma (Warkop Ngopiboss)',
  },
  {
    name: 'Lapak Jempol',
    hours: '06.30 – 08.30 WITA',
    address: 'Jln. Wijaya Kusuma (Warkop Ngopiboss)',
  },
];

/**
 * Halaman Beranda (/) dengan tampilan persis seperti acuan original menggunakan full Tailwind CSS.
 */
export default function HomePage() {
  const { openChat } = useChat();
  const { products, isLoading, error, refetch } = useProducts();

  const favoriteProducts = products.filter((item) => item.isFavorite);
  const displayedFavorites = (
    favoriteProducts.length > 0 ? favoriteProducts : products
  ).slice(0, 4);
  const favoriteIds = new Set(displayedFavorites.map((item) => item.id));
  const categoryImages = pickCategoryImages(products, favoriteIds);

  return (
    <div className="flex flex-col gap-10 sm:gap-12 lg:gap-16">
      {/* Hero: warna madu rata, ilustrasi roti melayang tanpa latar atau bingkai */}
      <section
        className="grid grid-cols-1 items-center gap-6 rounded-modal bg-honey p-5 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:p-[clamp(28px,4vw,52px)]"
        aria-labelledby="hero-heading"
      >
        <div className="flex flex-col items-start justify-center gap-4">
          <p className="text-[14px] font-bold text-brown-dark sm:text-[15px]">
            Jempol Bakery, Samarinda
          </p>
          <h1
            id="hero-heading"
            className="text-[clamp(28px,5.2vw,42px)] font-extrabold leading-[1.12] tracking-[-0.02em] text-brown-darker sm:text-[clamp(34px,3.6vw,50px)]"
          >
            Roti hangat, cerita manis setiap hari.
          </h1>
          <p className="max-w-[460px] text-[16px] leading-[1.6] text-brown-dark sm:text-[19px]">
            Roti lembut buatan rumahan, untuk momen sederhana yang terasa istimewa.
          </p>
          <div className="mt-2 flex flex-wrap gap-3 sm:mt-3">
            <Link to="/katalog">
              <Button variant="dark" size="lg">
                Lihat Katalog
              </Button>
            </Link>
          </div>
        </div>

        <div
          className="relative mx-auto flex aspect-[5/4] w-full max-w-[270px] items-end justify-end sm:max-w-[340px] lg:max-w-[430px]"
          aria-hidden="true"
        >
          <img
            src={ilustrasiRotiMelayangImg}
            alt=""
            className="pointer-events-none absolute left-[2%] top-[2%] z-[1] h-auto w-[39%] animate-float-alt drop-shadow-[0_14px_18px_rgba(55,29,14,0.14)] motion-reduce:animate-none"
          />
          <img
            src={ilustrasiKeranjangRotiImg}
            alt=""
            className="pointer-events-none relative z-[2] mb-[2%] mr-[2%] h-auto w-[78%] animate-float-slow drop-shadow-[0_18px_24px_rgba(55,29,14,0.18)] motion-reduce:animate-none"
          />
        </div>
      </section>

      {/* Kategori: preview foto roti & bocoran varian */}
      <section className="flex flex-col gap-6" aria-labelledby="menu-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="menu-heading" className="text-[24px] font-extrabold text-brown-dark sm:text-[28px]">
              Menu Kami
            </h2>
            <p className="text-brown-medium">
              Mau roti apa hari ini? Intip dulu varian yang paling sering dicari.
            </p>
          </div>
          <Link to="/katalog">
            <Button variant="outline" size="sm">
              Buka Katalog
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {CATEGORY_TILES.map((tile) => {
            const target =
              tile.category === 'Semua'
                ? '/katalog'
                : `/katalog?kategori=${encodeURIComponent(tile.category)}`;
            const tileImage = categoryImages[tile.category] || tile.fallbackImage;
            const mosaicImages =
              tile.mosaic &&
              tile.mosaic.map(
                (fallbackSrc, idx) =>
                  categoryImages.SemuaMosaic?.[idx] || fallbackSrc
              );
            return (
              <Link
                key={tile.label}
                to={target}
                className="group flex flex-col overflow-hidden rounded-card border border-cream-border bg-cream-card shadow-card-sm transition-all duration-200 hover:-translate-y-1 hover:border-honey-border hover:shadow-card"
              >
                {isLoading ? (
                  <Skeleton className="aspect-[4/3] w-full rounded-none" />
                ) : mosaicImages ? (
                  <div className="grid aspect-[4/3] w-full grid-cols-[1.35fr_1fr] gap-[3px] overflow-hidden bg-cream">
                    <img
                      src={mosaicImages[0]}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                    <div className="grid grid-rows-2 gap-[3px] overflow-hidden">
                      <img
                        src={mosaicImages[1]}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <img
                        src={mosaicImages[2]}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full overflow-hidden bg-honey-pale">
                    <img
                      src={tileImage}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col justify-between gap-3 p-4 sm:p-5">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[18px] font-extrabold text-brown-darker">
                        {tile.label}
                      </h3>
                      <ArrowRight
                        className="h-4 w-4 shrink-0 text-brown-medium transition-transform duration-150 group-hover:translate-x-1 group-hover:text-brown-darker"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="text-[14px] leading-[1.5] text-brown-medium">
                      {tile.description}
                    </p>
                  </div>

                  <span className="text-[13.5px] font-bold text-brown-dark group-hover:underline group-hover:underline-offset-4">
                    {tile.cta}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Roti Favorit Pelanggan */}
      <section className="flex flex-col gap-6" aria-labelledby="fav-heading">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="fav-heading" className="text-[24px] font-extrabold text-brown-dark sm:text-[28px]">
            Roti Favorit Pelanggan
          </h2>
          <Link to="/katalog">
            <Button variant="outline" size="sm">
              Lihat Semua
            </Button>
          </Link>
        </div>

        {isLoading && (
          <ProductGridSkeleton count={4} label="Memuat roti favorit..." />
        )}

        {!isLoading && error && (
          <EmptyState
            badge="!"
            title="Gagal memuat roti favorit"
            description={error}
            action={
              <Button variant="primary" onClick={refetch}>
                Coba Lagi
              </Button>
            }
          />
        )}

        {!isLoading && !error && displayedFavorites.length === 0 && (
          <EmptyState
            badge="0"
            title="Belum ada produk roti"
            description="Produk roti akan tampil di sini setelah ditambahkan admin."
          />
        )}

        {!isLoading && !error && displayedFavorites.length > 0 && (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {displayedFavorites.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* Tentang */}
      <section
        className="grid grid-cols-1 items-center gap-8 border-t border-cream-border pt-10 lg:grid-cols-[1fr_1.1fr] lg:gap-10"
        aria-labelledby="about-heading"
      >
        <div className="flex flex-col items-start gap-4">
          <h2 id="about-heading" className="text-[24px] font-extrabold text-brown-dark sm:text-[28px]">
            Tentang Jempol Bakery
          </h2>
          <p className="max-w-[480px] leading-[1.65] text-brown-dark">
            Jempol Bakery adalah usaha roti rumahan dari Samarinda. Roti kami
            dibuat sendiri dan bisa dibeli langsung di toko, lewat mobil roti
            keliling, atau dipesan secara online.
          </p>
          <p className="max-w-[480px] leading-[1.65] text-brown-dark">
            Bingung memilih roti? Tanyakan saja ke asisten kami, nanti dibantu
            sesuai selera dan budget.
          </p>
          <div className="mt-2">
            <Button variant="primary" onClick={openChat}>
              Tanya Asisten
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {ABOUT_PHOTOS.map((photo) => (
            <img
              key={photo.alt}
              src={photo.src}
              alt={photo.alt}
              className="aspect-[4/3] w-full rounded-card object-cover sm:aspect-[3/4]"
              loading="lazy"
            />
          ))}
        </div>
      </section>

      {/* Lokasi & Jam Buka */}
      <section className="flex flex-col gap-6" aria-labelledby="locations-heading">
        <div className="flex flex-col gap-1">
          <h2 id="locations-heading" className="text-[24px] font-extrabold text-brown-dark sm:text-[28px]">
            Lokasi &amp; Jam Buka
          </h2>
          <p className="text-brown-medium">
            Kunjungi cabang, outlet, lapak pagi, atau mobil roti Jempol Bakery di Samarinda.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {STORE_LOCATIONS.map((loc) => (
            <Card
              key={loc.name}
              padding="md"
              className={cn(
                'col-span-1 flex flex-col justify-between gap-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-honey-border',
                loc.featured ? 'lg:col-span-3' : 'lg:col-span-2'
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-[19px] font-extrabold text-brown-darker">
                  {loc.name}
                </h3>
                <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xs bg-honey-pale px-2.5 py-1 text-[13.5px] font-bold text-brown-darker">
                  <Clock className="h-[14px] w-[14px] stroke-[2.2]" aria-hidden="true" />
                  {loc.hours}
                </span>
              </div>

              <p className="flex items-start gap-2 text-[15px] leading-[1.55] text-brown-dark">
                <MapPin
                  className="mt-[3px] h-4 w-4 shrink-0 stroke-[2.1] text-brown-medium"
                  aria-hidden="true"
                />
                <span>{loc.address}</span>
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
