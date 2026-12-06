import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Card, Chip, EmptyState, Input } from '../../components/ui';
import ProductCard from '../../features/products/ProductCard';
import { PRODUCT_CATEGORIES } from '../../mocks/products';
import { useProducts } from '../../features/products/useProducts';
import { useChat } from '../../features/chatbot/useChat';
import { stripDigits } from '../../utils/format';
import styles from './CatalogPage.module.css';

/**
 * Halaman Katalog (/katalog) dengan pencarian dan filter chip kategori di sisi klien.
 */
export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('kategori');
  const validInitialCategory = PRODUCT_CATEGORIES.includes(initialCategory)
    ? initialCategory
    : 'Semua';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(validInitialCategory);
  const { products, isLoading, error, refetch } = useProducts();
  const { openChat } = useChat();

  const handleCategoryChange = (category) => {
    setSelectedCategory(category);
    if (category === 'Semua') {
      setSearchParams({});
    } else {
      setSearchParams({ kategori: category });
    }
  };

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return products.filter((item) => {
      const matchCategory =
        selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query);
      return matchCategory && matchSearch;
    });
  }, [products, searchQuery, selectedCategory]);

  const handleResetFilters = () => {
    setSearchQuery('');
    handleCategoryChange('Semua');
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Katalog Roti</h1>
        <p className={styles.subtitle}>
          Semua roti buatan Jempol Bakery. Pilih favoritmu.
        </p>
      </header>

      <div className={styles.filterBar}>
        <div className={styles.searchWrap}>
          <Input
            id="katalog-search"
            compact
            aria-label="Cari roti"
            placeholder="Cari roti..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(stripDigits(e.target.value))}
          />
        </div>
        <div className={styles.chipsWrap} role="group" aria-label="Filter kategori roti">
          {PRODUCT_CATEGORIES.map((category) => (
            <Chip
              key={category}
              active={selectedCategory === category}
              onClick={() => handleCategoryChange(category)}
            >
              {category}
            </Chip>
          ))}
        </div>
      </div>

      {isLoading && (
        <Card padding="lg">
          <p className={styles.loadingText}>Memuat katalog roti...</p>
        </Card>
      )}

      {!isLoading && error && (
        <EmptyState
          badge="!"
          title="Gagal memuat katalog"
          description={error}
          action={
            <Button variant="primary" onClick={refetch}>
              Coba Lagi
            </Button>
          }
        />
      )}

      {!isLoading && !error && filteredProducts.length === 0 && (
        <EmptyState
          badge="0"
          title="Roti tidak ditemukan"
          description="Coba kata kunci lain atau tanya asisten kami."
          action={
            <>
              {(searchQuery || selectedCategory !== 'Semua') && (
                <Button variant="outline" onClick={handleResetFilters}>
                  Tampilkan Semua Roti
                </Button>
              )}
              <Button variant="primary" onClick={openChat}>
                Tanya Asisten
              </Button>
            </>
          }
        />
      )}

      {!isLoading && !error && filteredProducts.length > 0 && (
        <div className={styles.grid}>
          {filteredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
