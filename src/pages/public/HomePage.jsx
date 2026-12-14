import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Flame,
  MapPin,
  Store,
} from 'lucide-react';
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

const MOBIL_STORY_PHOTO = {
  src: berandaRoti2Img,
  alt: 'Mobil roti keliling Jempol Bakery di Samarinda',
};

const TRUST_HIGHLIGHTS = [
  {
    kicker: 'Samarinda',
    title: 'Since 2019',
  },
  {
    kicker: 'Resep Dapur',
    title: '100% Homemade',
  },
  {
    kicker: 'Sertifikasi',
    title: 'Halal Certified',
  },
  {
    kicker: 'Panggang Harian',
    title: 'Fresh from the Oven',
  },
  {
    kicker: 'Harga Ramah',
    title: 'Mulai Rp5.000',
  },
];

const STORE_LOCATIONS = [
  {
    name: 'Cabang 1',
    type: 'Toko Utama',
    hours: '09.00 – 21.00 WITA',
    address: 'Jln. Gunung Lingai (dekat Kantor Kelurahan Gn. Lingai)',
    mapQuery: 'Jalan Gunung Lingai Kelurahan Gunung Lingai Samarinda',
    note: 'Buka penuh dari pagi sampai malam untuk belanja langsung.',
  },
  {
    name: 'Cabang 2',
    type: 'Toko Utama',
    hours: '06.30 – 21.00 WITA',
    address: 'Jln. Mas Penghulu (arah ke Masjid Tua Samarinda, Mangkupalas)',
    mapQuery: 'Jalan Mas Penghulu Mangkupalas Samarinda',
    note: 'Buka lebih pagi mulai 06.30 WITA untuk sarapan & bekal.',
  },
  {
    name: 'Mobil Jempol',
    type: 'Mobil Keliling',
    hours: '07.00 – 09.00 WITA',
    address: "Samping kiri Masjid Al Ma'ruf Vorvoo (depan Mall Lembuswana)",
    mapQuery: "Masjid Al Ma'ruf Vorvoo Mall Lembuswana Samarinda",
    note: 'Titik singgah mobil roti keliling khusus jam pagi.',
  },
  {
    name: 'Outlet Jempol',
    type: 'Outlet Mitra',
    hours: '11.00 – 20.00 WITA',
    address: 'Jln. Wijaya Kusuma (Warkop Ngopiboss)',
    mapQuery: 'Jalan Wijaya Kusuma Samarinda Kalimantan Timur',
    note: 'Tersedia di area Warkop Ngopiboss dari siang hingga malam.',
  },
  {
    name: 'Lapak Jempol',
    type: 'Lapak Pagi',
    hours: '06.30 – 08.30 WITA',
    address: 'Jln. Wijaya Kusuma (Warkop Ngopiboss)',
    mapQuery: 'Jalan Wijaya Kusuma Samarinda Kalimantan Timur',
    note: 'Lapak sarapan pagi dengan stok hangat yang cepat habis.',
  },
];

/**
 * Halaman Beranda (/) dengan tampilan persis seperti acuan original menggunakan full Tailwind CSS.
 */
export default function HomePage() {
  const { openChat } = useChat();
  const { products, isLoading, error, refetch } = useProducts();
  const [selectedLocationIndex, setSelectedLocationIndex] = useState(0);
  const locationTrackRef = useRef(null);
  const locationCardRefs = useRef([]);

  const activeLocation =
    STORE_LOCATIONS[selectedLocationIndex] || STORE_LOCATIONS[0];

  const selectLocationByIndex = (index) => {
    const safeIndex = Math.max(0, Math.min(STORE_LOCATIONS.length - 1, index));
    setSelectedLocationIndex(safeIndex);

    const track = locationTrackRef.current;
    const card = locationCardRefs.current[safeIndex];
    if (track && card) {
      const targetLeft =
        card.offsetLeft - Math.max(0, (track.clientWidth - card.clientWidth) / 2);
      track.scrollTo({ left: targetLeft, behavior: 'smooth' });
    }
  };

  const favoriteProducts = products.filter((item) => item.isFavorite);
  const displayedFavorites = (
    favoriteProducts.length > 0 ? favoriteProducts : products
  ).slice(0, 4);
  const favoriteIds = new Set(displayedFavorites.map((item) => item.id));
  const categoryImages = pickCategoryImages(products, favoriteIds);

  const showcaseProduct =
    products.find((item) => item.imageUrl && !favoriteIds.has(item.id)) ||
    products.find((item) => item.imageUrl) ||
    null;

  const aboutHighlights = [
    {
      icon: Flame,
      title: 'Panggang segar setiap hari',
      detail: 'Adonan empuk dengan isian manis & gurih melimpah langsung dari dapur rumahan.',
    },
    {
      icon: Store,
      title: 'Mudah dijangkau di 5 titik',
      detail: 'Tersedia di cabang toko, lapak pagi, outlet warkop, hingga mobil roti keliling.',
    },
  ];

  return (
    <div className="flex flex-col gap-10 sm:gap-12 lg:gap-16">
      {/* Hero: warna madu rata, ilustrasi roti melayang tanpa latar atau bingkai */}
      <section
        className="grid grid-cols-1 items-center gap-6 rounded-modal bg-honey p-5 sm:p-8 lg:grid-cols-[1.05fr_1fr] lg:gap-8 lg:p-[clamp(28px,4vw,52px)]"
        aria-labelledby="hero-heading"
      >
        <div className="flex flex-col items-start justify-center gap-4">
          <p className="text-[14px] font-bold text-brown-dark sm:text-[15px]">
            Jempol Bakery, Samarinda &middot; Since 2019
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

      {/* Keunggulan utama Jempol Bakery */}
      <section aria-label="Keunggulan Jempol Bakery">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-card border border-cream-border bg-cream-border shadow-card-sm lg:grid-cols-5">
          {TRUST_HIGHLIGHTS.map((item, idx) => (
            <div
              key={item.title}
              className={cn(
                'flex flex-col items-center justify-center gap-1 bg-cream-card px-4 py-4 text-center sm:px-5 sm:py-5',
                idx === TRUST_HIGHLIGHTS.length - 1 && 'col-span-2 lg:col-span-1'
              )}
            >
              <span className="text-[11px] font-extrabold uppercase tracking-[0.09em] text-brown-medium">
                {item.kicker}
              </span>
              <p className="text-[15px] font-extrabold leading-[1.25] text-brown-darker sm:text-[16px] xl:text-[17px]">
                {item.title}
              </p>
            </div>
          ))}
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
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {displayedFavorites.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        )}
      </section>

      {/* Tentang */}
      <section
        className="grid grid-cols-1 items-start gap-6 border-t border-cream-border pt-10 lg:grid-cols-[1.05fr_1.15fr] lg:items-center lg:gap-10"
        aria-labelledby="about-heading"
      >
        <div className="contents lg:flex lg:flex-col lg:items-start lg:gap-5">
          <div className="order-1 flex flex-col items-start gap-4 lg:order-none">
            <div className="flex flex-col items-start gap-2.5">
              <span className="inline-flex items-center rounded-xs bg-honey-pale px-2.5 py-1 text-[12.5px] font-bold text-brown-darker">
                Dapur Rumahan Samarinda
              </span>
              <h2 id="about-heading" className="text-[24px] font-extrabold text-brown-dark sm:text-[28px]">
                Tentang Jempol Bakery
              </h2>
              <p className="max-w-[500px] leading-[1.65] text-brown-dark">
                Dari adonan yang dipanggang hangat setiap pagi, Jempol Bakery menghadirkan
                roti rumahan bertekstur lembut dengan isian melimpah. Pas untuk sarapan
                keluarga, bekal kerja, maupun suguhan acara.
              </p>
            </div>

            <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
              {aboutHighlights.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex flex-col gap-1.5 rounded-card border border-cream-border bg-cream-card p-4 shadow-card-sm"
                  >
                    <h3 className="flex items-center gap-2 text-[15px] font-extrabold text-brown-darker">
                      <Icon className="h-4 w-4 shrink-0 stroke-[2.2] text-brown-medium" aria-hidden="true" />
                      <span>{item.title}</span>
                    </h3>
                    <p className="text-[13.5px] leading-[1.5] text-brown-medium">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="order-3 flex w-full flex-col gap-3 rounded-card border border-cream-border bg-cream-card p-4 shadow-card-sm sm:flex-row sm:items-center sm:justify-between lg:order-none lg:flex-col lg:items-start xl:flex-row xl:items-center">
            <div className="min-w-0">
              <p className="text-[14.5px] font-extrabold text-brown-darker">
                Bingung pilih roti atau ingin pesan?
              </p>
              <p className="text-[13px] text-brown-medium">
                Tanya asisten kami atau cek daftar pertanyaan umum.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:items-center">
              <Button
                variant="primary"
                size="sm"
                className="w-full sm:w-auto"
                onClick={openChat}
              >
                Tanya Asisten
              </Button>
              <Button
                asChild
                variant="outline"
                size="sm"
                className="w-full sm:w-auto"
              >
                <Link to="/faq">Pertanyaan Umum</Link>
              </Button>
            </div>
          </div>
        </div>

        <div className="order-2 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:order-none">
          <a
            href="#locations-heading"
            className="group flex flex-col overflow-hidden rounded-card border border-cream-border bg-cream-card shadow-card-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-honey-border"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-honey-pale">
              <img
                src={MOBIL_STORY_PHOTO.src}
                alt={MOBIL_STORY_PHOTO.alt}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                loading="lazy"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between gap-3 p-4">
              <div className="flex flex-col gap-1.5">
                <span className="w-fit rounded-xs bg-honey-pale px-2 py-0.5 text-[12px] font-bold text-brown-darker">
                  Cabang &amp; Mobil Keliling
                </span>
                <h3 className="text-[17px] font-extrabold text-brown-darker">
                  Hadir Sejak 06.30 WITA
                </h3>
                <p className="line-clamp-2 text-[13.5px] leading-[1.5] text-brown-medium">
                  Temui mobil keliling, lapak pagi, dan 2 cabang toko kami di Samarinda.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-brown-dark group-hover:underline group-hover:underline-offset-4">
                Lihat 5 titik lokasi
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </a>

          <Link
            to="/katalog"
            className="group flex flex-col overflow-hidden rounded-card border border-cream-border bg-cream-card shadow-card-sm transition-all duration-150 hover:-translate-y-0.5 hover:border-honey-border"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-honey-pale">
              {isLoading && !showcaseProduct ? (
                <Skeleton className="h-full w-full rounded-none" />
              ) : (
                <img
                  src={showcaseProduct?.imageUrl || berandaRoti3Img}
                  alt={
                    showcaseProduct?.name
                      ? `Varian ${showcaseProduct.name} dari Jempol Bakery`
                      : 'Roti Jempol Bakery yang sudah dikemas dalam nampan'
                  }
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between gap-3 p-4">
              <div className="flex flex-col gap-1.5">
                <span className="w-fit rounded-xs bg-honey-pale px-2 py-0.5 text-[12px] font-bold text-brown-darker">
                  {showcaseProduct ? `Varian ${showcaseProduct.category}` : 'Pilihan Katalog'}
                </span>
                <h3 className="line-clamp-1 text-[17px] font-extrabold text-brown-darker">
                  {showcaseProduct ? showcaseProduct.name : 'Ragam Rasa Manis & Gurih'}
                </h3>
                <p className="line-clamp-2 text-[13.5px] leading-[1.5] text-brown-medium">
                  {showcaseProduct?.description ||
                    'Penasaran varian apa saja yang tersedia hari ini? Cek semua daftar roti dan harganya.'}
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-[13.5px] font-bold text-brown-dark group-hover:underline group-hover:underline-offset-4">
                Jelajahi semua roti
                <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
              </span>
            </div>
          </Link>
        </div>
      </section>

      {/* Lokasi & Jam Buka: slider kartu lokasi + peta Google Maps interaktif */}
      <section className="flex flex-col gap-5" aria-labelledby="locations-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h2 id="locations-heading" className="text-[24px] font-extrabold text-brown-dark sm:text-[28px]">
              Lokasi &amp; Jam Buka
            </h2>
            <p className="text-brown-medium">
              Geser atau pilih cabang, outlet, lapak pagi, dan mobil keliling untuk melihat lokasi di peta.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[13px] font-bold text-brown-medium">
              {selectedLocationIndex + 1} / {STORE_LOCATIONS.length}
            </span>
            <button
              type="button"
              onClick={() => selectLocationByIndex(selectedLocationIndex - 1)}
              disabled={selectedLocationIndex === 0}
              aria-label="Lokasi sebelumnya"
              className="inline-flex h-9 w-9 items-center justify-center rounded-input border border-cream-border bg-cream-card text-brown-darker shadow-card-sm transition-colors hover:border-honey-border hover:bg-honey-pale disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4 stroke-[2.3]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => selectLocationByIndex(selectedLocationIndex + 1)}
              disabled={selectedLocationIndex === STORE_LOCATIONS.length - 1}
              aria-label="Lokasi berikutnya"
              className="inline-flex h-9 w-9 items-center justify-center rounded-input border border-cream-border bg-cream-card text-brown-darker shadow-card-sm transition-colors hover:border-honey-border hover:bg-honey-pale disabled:cursor-not-allowed disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4 stroke-[2.3]" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div
            ref={locationTrackRef}
            className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-1 scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            role="region"
            aria-label="Daftar lokasi Jempol Bakery"
          >
            {STORE_LOCATIONS.map((loc, idx) => {
              const isSelected = idx === selectedLocationIndex;
              return (
                <button
                  key={loc.name}
                  ref={(el) => {
                    locationCardRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => selectLocationByIndex(idx)}
                  aria-pressed={isSelected}
                  className={cn(
                    'flex w-[82%] shrink-0 snap-start flex-col justify-between gap-2.5 rounded-card border p-4 text-left transition-all duration-150 sm:w-[calc((100%-12px)/2)] lg:w-[calc((100%-24px)/3)] cursor-pointer',
                    isSelected
                      ? 'border-brown-dark bg-honey-pale/65 shadow-card-sm'
                      : 'border-cream-border bg-cream-card shadow-card-sm hover:border-honey-border hover:bg-honey-pale/25'
                  )}
                >
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-[16px] font-extrabold text-brown-darker sm:text-[17px]">
                        {loc.name}
                      </h3>
                      <span className="rounded-xs border border-cream-border bg-cream px-2 py-0.5 text-[11.5px] font-bold text-brown-medium">
                        {loc.type}
                      </span>
                    </div>
                    <span className="inline-flex w-fit items-center gap-1.5 whitespace-nowrap rounded-xs bg-honey-pale px-2.5 py-0.5 text-[12px] font-bold text-brown-darker">
                      <Clock className="h-3.5 w-3.5 shrink-0 stroke-[2.2]" aria-hidden="true" />
                      {loc.hours}
                    </span>
                  </div>

                  <p className="flex items-start gap-2 text-[13.5px] leading-[1.45] text-brown-dark">
                    <MapPin
                      className="mt-[2px] h-4 w-4 shrink-0 stroke-[2.1] text-brown-medium"
                      aria-hidden="true"
                    />
                    <span className="line-clamp-2">{loc.address}</span>
                  </p>
                </button>
              );
            })}
          </div>

          <div
            className="flex items-center justify-center gap-1.5"
            role="tablist"
            aria-label="Pilih titik lokasi"
          >
            {STORE_LOCATIONS.map((loc, idx) => {
              const isSelected = idx === selectedLocationIndex;
              return (
                <button
                  key={loc.name}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-label={`Pilih ${loc.name}`}
                  onClick={() => selectLocationByIndex(idx)}
                  className={cn(
                    'h-2 rounded-full transition-all duration-200 cursor-pointer',
                    isSelected
                      ? 'w-7 bg-brown-dark'
                      : 'w-2 bg-cream-border hover:bg-honey-border'
                  )}
                />
              );
            })}
          </div>
        </div>

        <Card
          padding="none"
          className="grid grid-cols-1 overflow-hidden lg:grid-cols-[340px_1fr]"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-cream-border bg-cream-card p-4 sm:p-5 lg:border-b-0 lg:border-r">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-xs bg-honey-pale px-2.5 py-0.5 text-[12px] font-bold text-brown-darker">
                  {activeLocation.type}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-brown-dark">
                  <Clock className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                  {activeLocation.hours}
                </span>
              </div>
              <h3 className="text-[19px] font-extrabold text-brown-darker sm:text-[21px]">
                {activeLocation.name}
              </h3>
              <p className="flex items-start gap-2 text-[14px] leading-[1.55] text-brown-dark">
                <MapPin
                  className="mt-[3px] h-4 w-4 shrink-0 stroke-[2.1] text-brown-medium"
                  aria-hidden="true"
                />
                <span>{activeLocation.address}</span>
              </p>
              <p className="text-[13.5px] leading-[1.5] text-brown-medium">
                {activeLocation.note}
              </p>
            </div>

            <div className="pt-1">
              <Button asChild variant="primary" size="sm">
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    activeLocation.mapQuery
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Buka Google Maps
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </Button>
            </div>
          </div>

          <div className="h-[230px] w-full bg-honey-pale sm:h-[270px] lg:h-[290px]">
            <iframe
              key={activeLocation.name}
              title={`Peta lokasi ${activeLocation.name} Jempol Bakery`}
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                activeLocation.mapQuery
              )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              className="h-full w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Card>
      </section>
    </div>
  );
}
