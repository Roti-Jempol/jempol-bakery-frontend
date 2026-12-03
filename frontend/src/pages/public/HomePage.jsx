import { Link } from 'react-router-dom';
import {
  berandaRoti1Img,
  berandaRoti2Img,
  berandaRoti3Img,
  rotiCokelatImg,
  rotiKejuImg,
  rotiKelapaImg,
  rotiSosisImg,
  rotiSusuImg,
  rotiTawarImg,
} from '../../assets';
import { Button, Card, EmptyState } from '../../components/ui';
import ProductCard from '../../features/products/ProductCard';
import { useChat } from '../../features/chatbot/useChat';
import { useProducts } from '../../features/products/useProducts';
import styles from './HomePage.module.css';

const CATEGORY_TILES = [
  { label: 'Semua Roti', category: 'Semua', image: berandaRoti3Img },
  { label: 'Roti Manis', category: 'Roti Manis', image: rotiSusuImg },
  { label: 'Roti Gurih', category: 'Roti Gurih', image: rotiSosisImg },
  { label: 'Roti Tawar', category: 'Roti Tawar', image: rotiTawarImg },
];

const HERO_HIGHLIGHTS = [
  'Dipanggang Setiap Pagi',
  'Lembut Tanpa Pengawet',
  '10+ Varian Rumahan',
];

const GALLERY_PHOTOS = [
  {
    src: berandaRoti3Img,
    alt: 'Aneka roti Jempol Bakery yang baru dikemas dari dapur',
  },
  {
    src: rotiKelapaImg,
    alt: 'Roti Kelapa hangat panggang harian Jempol Bakery',
  },
  {
    src: rotiSusuImg,
    alt: 'Roti Susu lembut buatan rumahan Jempol Bakery',
  },
  {
    src: berandaRoti2Img,
    alt: 'Mobil roti keliling Jempol Bakery di Samarinda',
  },
];

const PROMISE_ITEMS = [
  { title: 'Segar', desc: 'Dipanggang setiap hari' },
  { title: 'Rumahan', desc: 'Dibuat dengan hati' },
  { title: 'Lokal', desc: 'Dari Samarinda' },
];

/**
 * Halaman Beranda (/) sesuai acuan 01-beranda.
 */
export default function HomePage() {
  const { openChat } = useChat();
  const { products, isLoading, error, refetch } = useProducts();

  const favoriteProducts = products.filter((item) => item.isFavorite);
  const displayedFavorites = (
    favoriteProducts.length > 0 ? favoriteProducts : products
  ).slice(0, 4);

  return (
    <div className={styles.page}>
      {/* Hero Kuning */}
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroContent}>
          <span className={styles.heroBadge}>
            <span className={styles.heroBadgeDot} aria-hidden="true" />
            DARI DAPUR RUMAHAN · SAMARINDA
          </span>
          <h1 id="hero-heading" className={styles.heroTitle}>
            Roti hangat, cerita manis setiap hari.
          </h1>
          <p className={styles.heroSubtitle}>
            Roti lembut buatan rumahan, untuk momen sederhana yang terasa istimewa.
          </p>
          <div className={styles.heroActions}>
            <Link to="/katalog">
              <Button variant="dark" size="lg">
                Lihat Katalog
              </Button>
            </Link>
            <Button variant="outline" size="lg" onClick={openChat}>
              Tanya Chatbot
            </Button>
          </div>
          <ul className={styles.heroHighlights} aria-label="Keunggulan roti Jempol Bakery">
            {HERO_HIGHLIGHTS.map((item) => (
              <li key={item} className={styles.heroHighlightItem}>
                <span className={styles.heroHighlightDot} aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.heroVisual}>
          <div className={styles.heroMainFrame}>
            <img
              src={berandaRoti1Img}
              alt="Aneka roti hangat dan kotak kemasan Jempol Bakery"
              className={styles.heroCoverImg}
            />
            <div className={styles.heroFrameScrim} aria-hidden="true" />
            <div className={styles.heroFrameCaption}>
              <span className={styles.heroCaptionEyebrow}>Hangat dari Oven</span>
              <span className={styles.heroCaptionTitle}>Kemasan Khas Jempol Bakery</span>
            </div>
          </div>

          <div className={styles.heroSideStack}>
            <div className={styles.heroSubFrame}>
              <img
                src={rotiCokelatImg}
                alt="Roti Cokelat tabur meses khas Jempol Bakery"
                className={styles.heroCoverImg}
              />
              <span className={styles.heroMiniTag}>Roti Cokelat</span>
            </div>
            <div className={styles.heroSubFrame}>
              <img
                src={rotiKejuImg}
                alt="Roti Keju parut gurih manis Jempol Bakery"
                className={styles.heroCoverImg}
              />
              <span className={styles.heroMiniTag}>Roti Keju</span>
            </div>
          </div>
        </div>
      </section>

      {/* Ubin Kategori */}
      <section className={styles.section} aria-labelledby="menu-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="menu-heading" className={styles.sectionTitle}>
              Menu Kami
            </h2>
            <p className={styles.sectionSubtitle}>Mau roti apa hari ini?</p>
          </div>
        </div>

        <div className={styles.categoryGrid}>
          {CATEGORY_TILES.map((tile) => {
            const target =
              tile.category === 'Semua'
                ? '/katalog'
                : `/katalog?kategori=${encodeURIComponent(tile.category)}`;
            return (
              <Link key={tile.label} to={target} className={styles.categoryLink}>
                <Card padding="md" className={styles.categoryCard}>
                  <span className={styles.categoryDot} aria-hidden="true">
                    <img src={tile.image} alt="" className={styles.coverImg} />
                  </span>
                  <span className={styles.categoryLabel}>{tile.label}</span>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Roti Favorit Pelanggan */}
      <section className={styles.section} aria-labelledby="fav-heading">
        <div className={styles.sectionHeaderRow}>
          <h2 id="fav-heading" className={styles.sectionTitle}>
            Roti Favorit Pelanggan
          </h2>
          <Link to="/katalog">
            <Button variant="outline" size="sm">
              Lihat Semua
            </Button>
          </Link>
        </div>

        {isLoading && (
          <Card padding="lg">
            <p className={styles.stateText}>Memuat roti favorit...</p>
          </Card>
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
          <div className={styles.productGrid}>
            {displayedFavorites.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Janji Jempol Bakery & Banner Penutup */}
      <section className={styles.section} aria-labelledby="promise-heading">
        <div className={styles.sectionHeader}>
          <div>
            <h2 id="promise-heading" className={styles.sectionTitle}>
              Janji Jempol Bakery
            </h2>
            <p className={styles.sectionSubtitle}>
              Sederhana bahannya, istimewa rasanya.
            </p>
          </div>
        </div>

        <div className={styles.promiseGrid}>
          <div className={styles.promiseLeft}>
            <Card variant="highlight" padding="md">
              <div className={styles.promiseColumns}>
                {PROMISE_ITEMS.map((item) => (
                  <div key={item.title} className={styles.promiseItem}>
                    <h3 className={styles.promiseTitle}>{item.title}</h3>
                    <p className={styles.promiseDesc}>{item.desc}</p>
                  </div>
                ))}
              </div>
            </Card>

            <Card variant="dark" padding="lg" className={styles.closingBanner}>
              <h3 className={styles.closingTitle}>Bingung pilih roti?</h3>
              <p className={styles.closingDesc}>
                Tanya asisten kami, dapat rekomendasi sesuai selera dan budget.
              </p>
              <Button variant="primary" onClick={openChat}>
                Mulai Tanya
              </Button>
            </Card>
          </div>

          <div className={styles.galleryGrid} aria-label="Galeri dapur dan roti">
            {GALLERY_PHOTOS.map((photo) => (
              <div key={photo.alt} className={styles.galleryBox}>
                <img
                  src={photo.src}
                  alt={photo.alt}
                  className={styles.coverImg}
                  loading="lazy"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
