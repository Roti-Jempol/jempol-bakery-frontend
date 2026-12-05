import { Link } from 'react-router-dom';
import {
  berandaRoti2Img,
  berandaRoti3Img,
  ilustrasiKeranjangRotiImg,
  ilustrasiRotiMelayangImg,
  rotiKejuImg,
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
  { label: 'Semua Roti', category: 'Semua', image: rotiKejuImg },
  { label: 'Roti Manis', category: 'Roti Manis', image: rotiSusuImg },
  { label: 'Roti Gurih', category: 'Roti Gurih', image: rotiSosisImg },
  { label: 'Roti Tawar', category: 'Roti Tawar', image: rotiTawarImg },
];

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
      {/* Hero */}
      <section className={styles.hero} aria-labelledby="hero-heading">
        <div className={styles.heroContent}>
          <p className={styles.heroKicker}>Jempol Bakery, Samarinda</p>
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
        </div>

        <div className={styles.heroVisual} aria-hidden="true">
          <img
            src={ilustrasiRotiMelayangImg}
            alt=""
            className={styles.heroFloatImg}
          />
          <img
            src={ilustrasiKeranjangRotiImg}
            alt=""
            className={styles.heroBasketImg}
          />
        </div>
      </section>

      {/* Kategori */}
      <section className={styles.section} aria-labelledby="menu-heading">
        <div className={styles.sectionHeader}>
          <h2 id="menu-heading" className={styles.sectionTitle}>
            Menu Kami
          </h2>
          <p className={styles.sectionSubtitle}>Mau roti apa hari ini?</p>
        </div>

        <div className={styles.categoryGrid}>
          {CATEGORY_TILES.map((tile) => {
            const target =
              tile.category === 'Semua'
                ? '/katalog'
                : `/katalog?kategori=${encodeURIComponent(tile.category)}`;
            return (
              <Link key={tile.label} to={target} className={styles.categoryLink}>
                <img src={tile.image} alt="" className={styles.categoryImage} />
                <span className={styles.categoryLabel}>{tile.label}</span>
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

      {/* Tentang */}
      <section className={styles.about} aria-labelledby="about-heading">
        <div className={styles.aboutText}>
          <h2 id="about-heading" className={styles.sectionTitle}>
            Tentang Jempol Bakery
          </h2>
          <p className={styles.aboutParagraph}>
            Jempol Bakery adalah usaha roti rumahan dari Samarinda. Roti kami
            dibuat sendiri dan bisa dibeli langsung di toko, lewat mobil roti
            keliling, atau dipesan secara online.
          </p>
          <p className={styles.aboutParagraph}>
            Bingung memilih roti? Tanyakan saja ke asisten kami, nanti dibantu
            sesuai selera dan budget.
          </p>
          <div className={styles.aboutActions}>
            <Button variant="primary" onClick={openChat}>
              Tanya Asisten
            </Button>
          </div>
        </div>

        <div className={styles.aboutPhotos}>
          {ABOUT_PHOTOS.map((photo) => (
            <img
              key={photo.alt}
              src={photo.src}
              alt={photo.alt}
              className={styles.aboutImage}
              loading="lazy"
            />
          ))}
        </div>
      </section>
    </div>
  );
}
