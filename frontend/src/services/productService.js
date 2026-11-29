import api from './api';
import { DUMMY_PRODUCTS } from '../mocks/products';

const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

function normalizeProduct(item) {
  return {
    id: String(item.id ?? item._id ?? item.name),
    name: item.name ?? item.nama ?? 'Produk Roti',
    category: item.category ?? item.kategori ?? 'Roti Manis',
    price: Number(item.price ?? item.harga ?? 0),
    isFavorite: Boolean(item.isFavorite ?? item.favorit ?? false),
    imageUrl: item.imageUrl ?? item.foto ?? '',
    description: item.description ?? item.deskripsi ?? '',
  };
}

// Penyimpanan sementara di memori (bukan localStorage) agar CRUD mock langsung terlihat di /katalog.
let mockProductStore = DUMMY_PRODUCTS.map(normalizeProduct);

function shouldUseMockFallback(error) {
  return USE_MOCK_FALLBACK && !error?.response;
}

/**
 * Mengambil daftar produk roti dari GET /api/v1/produk.
 * @returns {Promise<{ products: Array, isMock: boolean }>}
 */
export async function getProducts() {
  try {
    const response = await api.get('/api/v1/produk');
    const rawList = Array.isArray(response.data)
      ? response.data
      : response.data?.data ?? [];
    return {
      products: rawList.map(normalizeProduct),
      isMock: false,
    };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      return {
        products: [...mockProductStore],
        isMock: true,
      };
    }
    throw error;
  }
}

/**
 * Menambahkan produk baru ke POST /api/v1/produk menggunakan multipart/form-data.
 * @param {FormData} formData
 */
export async function createProduct(formData) {
  try {
    const response = await api.post('/api/v1/produk', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const raw = response.data?.data ?? response.data;
    return normalizeProduct(raw);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const imageFile = formData.get('image');
      const previewUrl =
        imageFile instanceof File && imageFile.size > 0
          ? URL.createObjectURL(imageFile)
          : '';
      const created = normalizeProduct({
        id: `roti-${Date.now()}`,
        name: String(formData.get('name') || ''),
        category: String(formData.get('category') || 'Roti Manis'),
        price: Number(formData.get('price') || 0),
        imageUrl: previewUrl,
        isFavorite: false,
      });
      mockProductStore = [created, ...mockProductStore];
      return created;
    }
    throw error;
  }
}

/**
 * Memperbarui produk ke PUT /api/v1/produk/:id menggunakan multipart/form-data.
 * @param {string} id
 * @param {FormData} formData
 */
export async function updateProduct(id, formData) {
  try {
    const response = await api.put(`/api/v1/produk/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const raw = response.data?.data ?? response.data;
    return normalizeProduct(raw);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const imageFile = formData.get('image');
      const hasNewImage = imageFile instanceof File && imageFile.size > 0;
      const newPreviewUrl = hasNewImage ? URL.createObjectURL(imageFile) : null;

      let updatedItem = null;
      mockProductStore = mockProductStore.map((item) => {
        if (item.id !== String(id)) return item;
        updatedItem = {
          ...item,
          name: String(formData.get('name') || item.name),
          category: String(formData.get('category') || item.category),
          price: Number(formData.get('price') || item.price),
          imageUrl: newPreviewUrl ?? item.imageUrl,
        };
        return updatedItem;
      });
      return updatedItem;
    }
    throw error;
  }
}

/**
 * Menghapus produk melalui DELETE /api/v1/produk/:id.
 * @param {string} id
 */
export async function deleteProduct(id) {
  try {
    await api.delete(`/api/v1/produk/${id}`);
    return { ok: true };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      mockProductStore = mockProductStore.filter((item) => item.id !== String(id));
      return { ok: true, isMock: true };
    }
    throw error;
  }
}
