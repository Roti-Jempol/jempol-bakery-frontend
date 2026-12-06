import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button, Chip, EmptyState, Input } from '../../components/ui';
import ProductCard from '../../features/products/ProductCard';
import { ProductGridSkeleton } from '../../features/products/ProductCardSkeleton';
import { PRODUCT_CATEGORIES } from '../../mocks/products';
import { useProducts } from '../../features/products/useProducts';
import { useChat } from '../../features/chatbot/useChat';
import { stripDigits } from '../../utils/format';

/**
 * Halaman Katalog (/katalog) persis seperti acuan original dengan full Tailwind CSS.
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
    <div className="flex flex-col gap-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-[26px] font-extrabold text-brown-dark sm:text-[30px] md:text-[38px]">
          Katalog Roti
        </h1>
        <p className="text-brown-medium">
          Semua roti buatan Jempol Bakery. Pilih favoritmu.
        </p>
      </header>

      <div className="flex flex-col items-stretch gap-4 md:flex-row md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <Input
            id="katalog-search"
            compact
            aria-label="Cari roti"
            placeholder="Cari roti..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(stripDigits(e.target.value))}
          />
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter kategori roti"
        >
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
        <ProductGridSkeleton count={8} label="Memuat katalog roti..." />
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
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {filteredProducts.map((product, idx) => (
            <ProductCard
              key={`${selectedCategory}-${product.id}`}
              product={product}
              index={idx}
            />
          ))}
        </div>
      )}
    </div>
  );
}
