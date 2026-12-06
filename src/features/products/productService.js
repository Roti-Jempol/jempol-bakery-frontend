import api from '../../services/api';
import {
  donatGulaImg,
  rotiAbonImg,
  rotiCokelatImg,
  rotiKejuImg,
  rotiKelapaImg,
  rotiKopiImg,
  rotiPisangImg,
  rotiSosisImg,
  rotiSusuImg,
  rotiTawarImg,
} from '../../assets';
import { DUMMY_PRODUCTS } from '../../mocks/products';

const USE_MOCK_FALLBACK = import.meta.env.VITE_USE_MOCK_API !== 'false';

const PRODUCT_IMAGE_FALLBACKS = [
  { keywords: ['kelapa'], src: rotiKelapaImg },
  { keywords: ['susu'], src: rotiSusuImg },
  { keywords: ['sosis'], src: rotiSosisImg },
  { keywords: ['keju'], src: rotiKejuImg },
  { keywords: ['cokelat', 'coklat'], src: rotiCokelatImg },
  { keywords: ['abon'], src: rotiAbonImg },
  { keywords: ['tawar'], src: rotiTawarImg },
  { keywords: ['pisang'], src: rotiPisangImg },
  { keywords: ['kopi'], src: rotiKopiImg },
  { keywords: ['donat'], src: donatGulaImg },
];

function resolveProductImage(rawImage, name) {
  if (rawImage) {
    return rawImage;
  }
  const normalizedName = String(name || '').toLowerCase();
  const matched = PRODUCT_IMAGE_FALLBACKS.find((entry) =>
    entry.keywords.some((keyword) => normalizedName.includes(keyword))
  );
  return matched ? matched.src : '';
}

function normalizeProduct(item) {
  const name = item.nama ?? item.name ?? 'Produk Roti';
  const rawImage = item.foto_url ?? item.imageUrl ?? item.foto ?? '';
  return {
    id: String(item.id ?? item._id ?? item.nama ?? item.name),
    name,
    category: item.kategori ?? item.category ?? 'Roti Manis',
    price: Number(item.harga ?? item.price ?? 0),
    isFavorite: Boolean(item.isFavorite ?? item.favorit ?? false),
    imageUrl: resolveProductImage(rawImage, name),
    description: item.deskripsi ?? item.description ?? '',
  };
}

// Penyimpanan sementara di memori (bukan localStorage) agar CRUD mock langsung terlihat di /katalog.
let mockProductStore = DUMMY_PRODUCTS.map(normalizeProduct);

function shouldUseMockFallback(error) {
  return USE_MOCK_FALLBACK && !error?.response;
}

/**
 * Mengambil daftar produk roti dari GET /api/v1/products.
 * @returns {Promise<{ products: Array, isMock: boolean }>}
 */
export async function getProducts() {
  try {
    const response = await api.get('/api/v1/products');
    const payload = response.data?.data ?? response.data;
    const rawList = Array.isArray(payload)
      ? payload
      : Array.isArray(payload?.products)
        ? payload.products
        : [];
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
 * Menambahkan produk baru ke POST /api/v1/products menggunakan multipart/form-data.
 * Field sesuai backend: nama, kategori, harga, foto.
 * @param {FormData} formData
 */
export async function createProduct(formData) {
  try {
    const response = await api.post('/api/v1/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const payload = response.data?.data ?? response.data;
    const raw = payload?.product ?? payload;
    return normalizeProduct(raw);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const imageFile = formData.get('foto');
      const previewUrl =
        imageFile instanceof File && imageFile.size > 0
          ? URL.createObjectURL(imageFile)
          : '';
      const created = normalizeProduct({
        id: `roti-${Date.now()}`,
        nama: String(formData.get('nama') || ''),
        kategori: String(formData.get('kategori') || 'Roti Manis'),
        harga: Number(formData.get('harga') || 0),
        foto_url: previewUrl,
        isFavorite: false,
      });
      mockProductStore = [created, ...mockProductStore];
      return created;
    }
    throw error;
  }
}

/**
 * Memperbarui produk ke PUT /api/v1/products/:id menggunakan multipart/form-data.
 * @param {string} id
 * @param {FormData} formData
 */
export async function updateProduct(id, formData) {
  try {
    const response = await api.put(`/api/v1/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    const payload = response.data?.data ?? response.data;
    const raw = payload?.product ?? payload;
    return normalizeProduct(raw);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const imageFile = formData.get('foto');
      const hasNewImage = imageFile instanceof File && imageFile.size > 0;
      const newPreviewUrl = hasNewImage ? URL.createObjectURL(imageFile) : null;

      let updatedItem = null;
      mockProductStore = mockProductStore.map((item) => {
        if (item.id !== String(id)) return item;
        updatedItem = {
          ...item,
          name: String(formData.get('nama') || item.name),
          category: String(formData.get('kategori') || item.category),
          price: Number(formData.get('harga') || item.price),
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
 * Menghapus produk melalui DELETE /api/v1/products/:id.
 * @param {string} id
 */
export async function deleteProduct(id) {
  try {
    await api.delete(`/api/v1/products/${id}`);
    return { ok: true };
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      mockProductStore = mockProductStore.filter((item) => item.id !== String(id));
      return { ok: true, isMock: true };
    }
    throw error;
  }
}
