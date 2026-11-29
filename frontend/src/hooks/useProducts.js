import { useState, useEffect, useCallback } from 'react';
import { getProducts } from '../services/productService';

/**
 * Hook untuk mengambil daftar produk beserta state loading, error, dan muat ulang.
 */
export function useProducts() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const result = await getProducts();
      setProducts(result.products);
    } catch (err) {
      setError(err?.friendlyMessage || 'Gagal memuat daftar roti. Silakan coba lagi.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  return { products, isLoading, error, refetch: fetchProducts };
}
