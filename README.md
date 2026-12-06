# Frontend Website Jempol Bakery

Aplikasi frontend **Jempol Bakery** (sistem pencatatan penjualan harian, katalog roti, ulasan pelanggan, dan chatbot AI) untuk UMKM roti rumahan di Samarinda. Dibangun dengan React 18, Vite, JavaScript, React Router v6, Axios, Tailwind CSS v3, dan komponen shadcn/ui (Radix UI + Lucide Icons).

---

## 1. Cara Menjalankan

### Prasyarat
- Node.js (disarankan v20+ atau v24) dan npm

### Langkah Menjalankan (Development)
```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Aplikasi berjalan secara default di `http://localhost:5173`.

### Perintah Lain
- **Lint**: `npm run lint`
- **Build Produksi**: `npm run build`
- **Pratinjau Build**: `npm run preview`

---

## 2. Environment Variables (`.env.example`)

Variabel bawaan di `frontend/.env.example`:

| Variabel | Nilai Default | Keterangan |
|---|---|---|
| `VITE_API_BASE_URL` | `http://localhost:5000` | Base URL backend Express untuk seluruh pemanggilan Axios di `src/services/api.js`. |
| `VITE_LOOKER_EMBED_URL` | *(kosong)* | URL embed iframe Looker Studio untuk grafik pendapatan di halaman Dashboard (`/admin`). Jika kosong, tampil kotak placeholder. |

Variabel opsional untuk mematikan cadangan mock saat menguji langsung ke backend nyata:

| Variabel | Default | Keterangan |
|---|---|---|
| `VITE_USE_MOCK_API` | Aktif selama `!== 'false'` | Set ke `false` pada `.env` jika ingin menonaktifkan fallback mock pada auth, produk, transaksi, rekap, dan ulasan saat backend tidak merespons. |
| `VITE_USE_MOCK_CHAT` | Aktif selama `!== 'false'` | Set ke `false` pada `.env` agar `chatService.js` langsung memanggil `POST /api/v1/chat`. |

---

## 3. Struktur Folder & Aturan Penamaan (`frontend/src/`)

```text
frontend/src/
├── app/                   # Titik masuk aplikasi & router (App.jsx, AppRoutes.jsx, ProtectedRoute.jsx)
├── assets/
│   ├── images/            # Aset gambar statis (logo-jempol.jpg)
│   └── index.js
├── components/
│   ├── layout/            # Tata letak halaman (PublicLayout.jsx, AdminLayout.jsx + .module.css)
│   └── ui/                # Komponen dasar reusable (Button, Card, Input, Logo, Modal, Table, dll.) + index.js
├── features/
│   ├── auth/              # AuthContext, AuthProvider, useAuth, authService
│   ├── chatbot/           # ChatWidget, ChatContext, ChatProvider, useChat, chatService
│   ├── dashboard/         # LookerEmbed
│   └── products/          # ProductCard, ProductFormModal, useProducts, productService
├── mocks/                 # Data cadangan bertanda DUMMY (authMock, chat, faq, products, reviews, transactions)
├── pages/
│   ├── admin/             # LoginPage, DashboardPage, RecordTransactionPage, RecapPage, RecapDetailPage, ManageProductsPage, ReviewsListPage
│   └── public/            # HomePage, CatalogPage, FaqPage, ReviewPage, NotFoundPage, AccessDeniedPage
├── services/              # Konfigurasi Axios bersama (api.js) & layanan bersama (transactionService, reviewService, faqService)
├── styles/                # Design tokens (tokens.css) & CSS global + direktif Tailwind (global.css)
├── utils/                 # Utilitas bersama (format.js)
└── main.jsx               # Entry point Vite
```

### Aturan Penamaan
- **Komponen & halaman**: `PascalCase` dalam Bahasa Inggris (`ProductCard.jsx`, `RecapPage.jsx`, `ManageProductsPage.jsx`).
- **Hook**: `camelCase` diawali `use` (`useAuth.js`, `useChat.js`, `useProducts.js`).
- **Util & service**: `camelCase` (`format.js`, `productService.js`, `transactionService.js`).
- **Folder**: huruf kecil (`kebab-case` bila >1 kata).
- **Bahasa**: nama kode & file berbahasa Inggris secara konsisten, sedangkan seluruh teks tampilan ke pengguna berbahasa Indonesia.
- **Styling & Komponen UI**: 100% menggunakan **Tailwind CSS v3** (`tailwind.config.js`, `src/styles/global.css`) dan komponen **shadcn/ui** (`Button`, `Badge`, `Card`, `Dialog`/`Modal`, `Accordion`, `Table`, `Input`, `Textarea`, `Select`) dengan alias `@/` dan helper `src/lib/utils.js` (`cn`).

---

## 4. Daftar Rute

### Rute Publik (`PublicLayout`)
- `/` — Beranda (hero, ubin kategori, 4 roti favorit, Janji Jempol Bakery)
- `/katalog` — Katalog roti (pencarian, filter chip kategori, grid produk, state kosong)
- `/faq` — Pertanyaan Umum (accordion 1 item terbuka pada satu waktu + CTA chatbot)
- `/ulasan` — Form Beri Ulasan pelanggan + state validasi & sukses
- `*` — Halaman 404 (Halaman tidak ditemukan)

### Rute Autentikasi
- `/login` — Halaman Login Admin

### Rute Admin Terproteksi (`AdminLayout`)
*Jika belum masuk, `ProtectedRoute` menampilkan halaman Akses Ditolak dengan tombol ke `/login`.*
- `/admin` — Dashboard (ringkasan penjualan + filter rentang tanggal + `LookerEmbed`)
- `/admin/transaksi` — Catat Transaksi harian (tanggal, jalur, stepper roti, ringkasan, tabel transaksi hari ini)
- `/admin/rekap` — Rekap Transaksi bulanan/keseluruhan + Ekspor PDF
- `/admin/rekap/:tanggal` — Detail Rekap satu hari (filter jalur, pendapatan per jalur, roti terjual, detail transaksi, Ekspor PDF)
- `/admin/produk` — Kelola Produk (pencarian, chip kategori, tabel, modal tambah/ubah multipart, konfirmasi hapus)
- `/admin/ulasan` — Daftar Ulasan masuk (hanya terlihat admin, urutan terbaru/terlama)

---

## 5. Daftar Endpoint API & Kontrak Data

Seluruh pemanggilan API melewati `src/services/api.js` (dengan `Authorization: Bearer <token>` dari memori jika tersedia), disesuaikan dengan kontrak `Jempol-Bakery-BE/jempol-bakery-api.postman_collection.json`.

### A. Health Check (`src/services/api.js`)
1. **`GET /api/v1/health`** (`checkHealth`)
   - Response: `{ "status": "success", "message": "API Jempol Bakery aktif dan berjalan normal.", "timestamp": "..." }`

### B. Autentikasi (`src/features/auth/authService.js`)
1. **`POST /api/v1/auth/login`**
   - Request: `{ "identifier": "admin", "password": "..." }` *(mendukung username atau email)*
   - Response: `{ "status": "success", "data": { "token": "...", "admin": { "id": "...", "username": "admin", "email": "..." } } }`
   - Error `400/401/403`: frontend menampilkan `"Email atau kata sandi salah. Coba lagi."`
2. **`GET /api/v1/auth/me`** *(Bearer)*
   - Response: `{ "status": "success", "data": { "admin": { ... } } }`
3. **`POST /api/v1/auth/logout`**
   - Response: `{ "status": "success", "message": "Logout berhasil." }`

### C. Katalog Produk (`src/features/products/productService.js`)
1. **`GET /api/v1/products`** *(mendukung query opsional `?kategori=...&q=...`)*
   - Response: `{ "status": "success", "total": ..., "data": { "products": [{ "id": "...", "nama": "Roti Cokelat", "kategori": "Roti Manis", "harga": 8000, "foto_url": "..." }] } }`
2. **`GET /api/v1/products/:id`** (`getProductById`)
   - Response: `{ "status": "success", "data": { "product": { ... } } }`
3. **`POST /api/v1/products`** *(Bearer; mendukung `multipart/form-data` dengan field `nama`, `kategori`, `harga`, `foto` maupun JSON dengan `foto_url`)*
   - Response: `{ "status": "success", "data": { "product": { ... } } }`
4. **`PUT /api/v1/products/:id`** *(Bearer; mendukung `multipart/form-data` maupun JSON parsial)*
   - Response: `{ "status": "success", "data": { "product": { ... } } }`
5. **`DELETE /api/v1/products/:id`** *(Bearer)*
   - Response: `{ "status": "success" }`

### D. Transaksi & Rekap (`src/services/transactionService.js`)
1. **`POST /api/v1/transactions`** *(Bearer)*
   - Request: `{ "jalur": "toko", "items": [{ "produk_id": "<uuid>", "jumlah": 2 }], "tanggal": "2026-11-25" }` *(`tanggal` opsional)*
   - Response: `{ "status": "success", "data": { "transaction": { "id": "...", "tanggal": "...", "jalur": "toko", "total_nominal": 16000, "items": [...] } } }`
2. **`GET /api/v1/transactions`** *(Bearer; mendukung `?tanggal=&jalur=&month=&limit=&page=`)*
   - Response: `{ "status": "success", "total": ..., "data": { "transactions": [ ... ] } }`
3. **`GET /api/v1/transactions/:id`** *(Bearer; `getTransactionById`)*
   - Response: `{ "status": "success", "data": { "transaction": { ... } } }`
4. **`DELETE /api/v1/transactions/:id`** *(Bearer; `deleteTransaction`)*
   - Response: `{ "status": "success" }`
5. **`GET /api/v1/recap?month=YYYY-MM`** *(Bearer; atau `month=all`)*
   - Response: `{ "status": "success", "data": { "recap": [{ "tanggal": "2026-11-25", "jumlah_transaksi": 12, "roti_terjual": 48, "pendapatan": 412000 }] } }`
6. **`GET /api/v1/recap/:tanggal?jalur=all`** *(Bearer; `jalur`: `all` | `toko` | `mobil` | `online`)*
   - Response: `{ "status": "success", "data": { "tanggal": "...", "filter_jalur": "...", "summary": { "pendapatan_hari_ini": ..., "jumlah_transaksi": ..., "total_roti_terjual": ..., "pendapatan_per_jalur": { "toko": ..., "mobil": ..., "online": ... } }, "roti_terjual": [...], "transaksi": [...] } }`

### E. Ulasan (`src/services/reviewService.js`)
1. **`POST /api/v1/reviews`**
   - Request: `{ "nama": "", "email": "", "rating": 5, "isi_ulasan": "..." }`
   - Response: `{ "status": "success", "data": { "id": "...", "created_at": "..." } }`
2. **`GET /api/v1/reviews`** *(Bearer; mendukung filter opsional `?rating=1..5`)*
   - Response: `{ "status": "success", "total_ulasan": ..., "rata_rata_rating": ..., "data": { "reviews": [{ "id": "...", "nama": "...", "email": "...", "rating": 5, "isi_ulasan": "...", "created_at": "..." }] } }`

### F. FAQ & Chatbot (`src/services/faqService.js`, `src/features/chatbot/chatService.js`)
1. **`GET /api/v1/faq`**
   - Response: `{ "status": "success", "total": ..., "data": { "faqs": [{ "id": "...", "pertanyaan": "...", "jawaban": "...", "urutan": 1 }] } }`
2. **`POST /api/v1/chat`**
   - Request: `{ "pesan": "Rekomendasi roti manis?" }` *(maks. 500 karakter)*
   - Response: `{ "status": "success", "data": { "intent": "...", "jawaban": "...", "kontak_pengaman": { ... } } }`
3. **`GET /api/v1/chat/history?limit=50`** *(Bearer; `getChatHistory`)*
   - Response: `{ "status": "success", "total": ..., "data": { "history": [{ "id": "...", "pesan_pengguna": "...", "intent": "...", "respons_ai": "...", "created_at": "..." }] } }`

---

## 6. Bagian yang Masih Memakai Mock (`DUMMY`)

Semua data cadangan diisolasi di `frontend/src/mocks/` (tanpa `localStorage`) dan hanya aktif jika backend tidak dapat dihubungi (`!error.response`):

1. **`src/mocks/authMock.js`**: Kredensial login cadangan (`admin` / `adminJempol2026!` atau `admin@jempolbakery.id` / `admin123`) saat server belum berjalan.
2. **`src/mocks/products.js`**: 8 produk roti awal disimpan di memori `productService.js` saat backend belum merespons (CRUD di `/admin/produk` tetap tersinkronisasi di memori ke `/katalog` dan `/`).
3. **`src/mocks/transactions.js`**: Data transaksi awal untuk bulan berjalan dan bulan sebelumnya (dipakai oleh `transactionService.js` saat backend belum merespons).
4. **`src/mocks/reviews.js`**: 3 ulasan awal untuk `/admin/ulasan` (ulasan baru dari `/ulasan` otomatis masuk ke store memori).
5. **`src/mocks/faq.js`**: Daftar pertanyaan & jawaban FAQ (termasuk placeholder `[isi dari klien]` untuk jam operasional dan alamat toko).
6. **`src/mocks/chat.js`**: Simulasi balasan Asisten Jempol dengan jeda 1 detik, batasan topik di luar roti/toko, dan simulasi error (`"simulasi error"`).
7. **Aset visual & konten klien**: Logo asli (`logo-jempol.jpg`) sudah terpasang di seluruh halaman dan favicon, sedangkan foto produk, foto dapur di Beranda, jam operasional, dan alamat lengkap masih menggunakan placeholder kotak/lingkaran madu serta teks `[isi dari klien]` / `[alamat lengkap]`.
