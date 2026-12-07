import api, { API_BASE_URL } from '../../services/api';

export const PRODUCT_CATEGORIES = ['Semua', 'Manis', 'Asin'];

const ASIN_ALIASES = ['asin', 'roti asin', 'roti gurih', 'gurih', 'roti asin/gurih'];
const MANIS_ALIASES = ['manis', 'roti manis'];

export function normalizeProductCategory(rawCategory) {
  const trimmed = String(rawCategory || '').trim();
  if (!trimmed) return 'Manis';
  const lower = trimmed.toLowerCase();
  if (ASIN_ALIASES.includes(lower)) return 'Asin';
  if (MANIS_ALIASES.includes(lower)) return 'Manis';
  return trimmed;
}

function toApiCategory(uiCategory) {
  const trimmed = String(uiCategory || '').trim();
  if (trimmed === 'Manis') return 'manis';
  if (trimmed === 'Asin') return 'asin';
  return trimmed;
}

function prepareProductPayload(payload) {
  if (payload instanceof FormData) {
    if (!payload.has('kategori')) return payload;
    const cloned = new FormData();
    for (const [key, value] of payload.entries()) {
      cloned.append(key, key === 'kategori' ? toApiCategory(value) : value);
    }
    return cloned;
  }

  if (payload && typeof payload === 'object' && payload.kategori !== undefined) {
    return {
      ...payload,
      kategori: toApiCategory(payload.kategori),
    };
  }

  return payload;
}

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

function resolveProductImage(rawImage) {
  if (!rawImage) return '';
  const trimmed = String(rawImage).trim();
  if (trimmed.startsWith('/uploads/')) {
    return `${API_BASE_URL}${trimmed}`;
  }
  return trimmed;
}

function normalizeProduct(item) {
  const name = item.nama ?? item.name ?? 'Produk Roti';
  const rawImage = item.foto_url ?? item.imageUrl ?? item.foto ?? '';
  return {
    id: String(item.id ?? item._id ?? item.nama ?? item.name),
    name,
    category: normalizeProductCategory(item.kategori ?? item.category),
    price: Number(item.harga ?? item.price ?? 0),
    isFavorite: Boolean(item.isFavorite ?? item.favorit ?? false),
    imageUrl: resolveProductImage(rawImage),
    description: item.deskripsi ?? item.description ?? '',
  };
}

/**
 * Mengambil daftar produk roti dari GET /api/v1/products.
 * Mendukung query opsional ?kategori=...&q=... sesuai kontrak Postman.
 * @param {{ kategori?: string, q?: string }} [filters]
 * @returns {Promise<{ products: Array }>}
 */
export async function getProducts({ kategori, q } = {}) {
  const params = {};
  if (kategori && kategori !== 'Semua') {
    params.kategori = toApiCategory(kategori);
  }
  if (q && String(q).trim()) {
    params.q = String(q).trim();
  }

  const response = await api.get('/api/v1/products', { params });
  const payload = response.data?.data ?? response.data;
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.products)
      ? payload.products
      : [];
  return {
    products: rawList.map(normalizeProduct),
  };
}

/**
 * Mengambil detail satu produk berdasarkan ID melalui GET /api/v1/products/:id.
 * @param {string} id
 */
export async function getProductById(id) {
  const response = await api.get(`/api/v1/products/${id}`);
  const payload = response.data?.data ?? response.data;
  const raw = payload?.product ?? payload;
  return normalizeProduct(raw);
}

/**
 * Menambahkan produk baru ke POST /api/v1/products.
 * Mendukung FormData (nama, kategori, harga, foto) maupun JSON (nama, kategori, harga, foto_url).
 * @param {FormData | { nama: string, kategori: string, harga: number, foto_url?: string }} payload
 */
export async function createProduct(payload) {
  const response = await api.post(
    '/api/v1/products',
    prepareProductPayload(payload)
  );
  const body = response.data?.data ?? response.data;
  const raw = body?.product ?? body;
  return normalizeProduct(raw);
}

/**
 * Memperbarui produk ke PUT /api/v1/products/:id.
 * Mendukung FormData maupun JSON parsial (misal { harga: 10000 }).
 * @param {string} id
 * @param {FormData | { nama?: string, kategori?: string, harga?: number, foto_url?: string }} payload
 */
export async function updateProduct(id, payload) {
  const response = await api.put(
    `/api/v1/products/${id}`,
    prepareProductPayload(payload)
  );
  const body = response.data?.data ?? response.data;
  const raw = body?.product ?? body;
  return normalizeProduct(raw);
}

/**
 * Menghapus produk melalui DELETE /api/v1/products/:id.
 * @param {string} id
 */
export async function deleteProduct(id) {
  await api.delete(`/api/v1/products/${id}`);
  return { ok: true };
}
