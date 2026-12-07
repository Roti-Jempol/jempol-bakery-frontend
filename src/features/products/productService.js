import api, { API_BASE_URL, shouldUseMockFallback } from '../../services/api';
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

export const PRODUCT_CATEGORIES = [
  'Semua',
  'Roti Manis',
  'Roti Gurih',
  'Roti Tawar',
];

export function filterProducts(products, { searchQuery = '', category = 'Semua' } = {}) {
  const query = searchQuery.trim().toLowerCase();
  return products.filter((item) => {
    const matchCategory = category === 'Semua' || item.category === category;
    const matchSearch =
      !query ||
      item.name.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchCategory && matchSearch;
  });
}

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
    const trimmed = String(rawImage).trim();
    if (trimmed.startsWith('/uploads/')) {
      return `${API_BASE_URL}${trimmed}`;
    }
    return trimmed;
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

function extractProductFields(payload) {
  if (payload instanceof FormData) {
    const imageFile = payload.get('foto');
    const hasFile = imageFile instanceof File && imageFile.size > 0;
    const fotoUrlValue = payload.get('foto_url');
    return {
      nama: payload.has('nama') ? String(payload.get('nama') || '') : undefined,
      kategori: payload.has('kategori')
        ? String(payload.get('kategori') || '')
        : undefined,
      harga: payload.has('harga') ? Number(payload.get('harga') || 0) : undefined,
      foto_url: hasFile
        ? URL.createObjectURL(imageFile)
        : fotoUrlValue != null
          ? String(fotoUrlValue)
          : undefined,
    };
  }

  return {
    nama: payload?.nama,
    kategori: payload?.kategori,
    harga: payload?.harga !== undefined ? Number(payload.harga) : undefined,
    foto_url: payload?.foto_url,
  };
}

/**
 * Mengambil daftar produk roti dari GET /api/v1/products.
 * Mendukung query opsional ?kategori=...&q=... sesuai kontrak Postman.
 * @param {{ kategori?: string, q?: string }} [filters]
 * @returns {Promise<{ products: Array, isMock: boolean }>}
 */
export async function getProducts({ kategori, q } = {}) {
  const params = {};
  if (kategori && kategori !== 'Semua') {
    params.kategori = kategori;
  }
  if (q && String(q).trim()) {
    params.q = String(q).trim();
  }

  try {
    const response = await api.get('/api/v1/products', { params });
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
      const queryLower = (params.q || '').toLowerCase();
      const filtered = mockProductStore.filter((item) => {
        const matchCategory = !params.kategori || item.category === params.kategori;
        const matchQuery =
          !queryLower || item.name.toLowerCase().includes(queryLower);
        return matchCategory && matchQuery;
      });
      return {
        products: filtered,
        isMock: true,
      };
    }
    throw error;
  }
}

/**
 * Mengambil detail satu produk berdasarkan ID melalui GET /api/v1/products/:id.
 * @param {string} id
 */
export async function getProductById(id) {
  try {
    const response = await api.get(`/api/v1/products/${id}`);
    const payload = response.data?.data ?? response.data;
    const raw = payload?.product ?? payload;
    return normalizeProduct(raw);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const found = mockProductStore.find((item) => item.id === String(id));
      if (!found) {
        throw new Error(`Produk dengan ID '${id}' tidak ditemukan.`);
      }
      return found;
    }
    throw error;
  }
}

/**
 * Menambahkan produk baru ke POST /api/v1/products.
 * Mendukung FormData (nama, kategori, harga, foto) maupun JSON (nama, kategori, harga, foto_url).
 * @param {FormData | { nama: string, kategori: string, harga: number, foto_url?: string }} payload
 */
export async function createProduct(payload) {
  try {
    const response = await api.post('/api/v1/products', payload);
    const body = response.data?.data ?? response.data;
    const raw = body?.product ?? body;
    return normalizeProduct(raw);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const fields = extractProductFields(payload);
      const created = normalizeProduct({
        id: `roti-${Date.now()}`,
        nama: fields.nama || '',
        kategori: fields.kategori || 'Roti Manis',
        harga: Number(fields.harga || 0),
        foto_url: fields.foto_url || '',
        isFavorite: false,
      });
      mockProductStore = [created, ...mockProductStore];
      return created;
    }
    throw error;
  }
}

/**
 * Memperbarui produk ke PUT /api/v1/products/:id.
 * Mendukung FormData maupun JSON parsial (misal { harga: 10000 }).
 * @param {string} id
 * @param {FormData | { nama?: string, kategori?: string, harga?: number, foto_url?: string }} payload
 */
export async function updateProduct(id, payload) {
  try {
    const response = await api.put(`/api/v1/products/${id}`, payload);
    const body = response.data?.data ?? response.data;
    const raw = body?.product ?? body;
    return normalizeProduct(raw);
  } catch (error) {
    if (shouldUseMockFallback(error)) {
      const fields = extractProductFields(payload);

      let updatedItem = null;
      mockProductStore = mockProductStore.map((item) => {
        if (item.id !== String(id)) return item;
        updatedItem = {
          ...item,
          name: fields.nama !== undefined ? fields.nama : item.name,
          category:
            fields.kategori !== undefined ? fields.kategori : item.category,
          price: fields.harga !== undefined ? fields.harga : item.price,
          imageUrl:
            fields.foto_url !== undefined
              ? resolveProductImage(fields.foto_url, fields.nama ?? item.name)
              : item.imageUrl,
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
