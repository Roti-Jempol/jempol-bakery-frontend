# Frontend Website Jempol Bakery

Aplikasi frontend **Jempol Bakery** (sistem pencatatan penjualan harian, katalog roti, ulasan pelanggan, dan chatbot AI) untuk UMKM roti rumahan di Samarinda. Dibangun dengan React 18, Vite, JavaScript, React Router v6, Axios, dan CSS Modules.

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

## 3. Struktur Folder (`frontend/src/`)

```text
frontend/src/
├── assets/        # Placeholder folder aset gambar statis (foto roti, logo asli)
├── components/    # Komponen UI reusable + CSS Modules (Button, Card, Input, Modal, dll.)
├── hooks/         # AuthContext/AuthProvider/useAuth, ChatContext/ChatProvider/useChat, useProducts
├── layouts/       # PublicLayout (navbar, footer, ChatWidget) & AdminLayout (sidebar + drawer mobile)
├── mocks/         # Data cadangan bertanda DUMMY (authMock, products, faq, chat, transactions, reviews)
├── pages/         # Seluruh halaman publik dan admin
├── routes/        # AppRoutes.jsx dan ProtectedRoute.jsx
├── services/      # Lapisan Axios terpusat (api.js + service per resource)
├── styles/        # Design tokens (tokens.css) dan gaya global (global.css)
└── utils/         # Utilitas formatRupiah, formatTanggal, formatBulan, getTodayISO, getYearMonthISO
```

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

Seluruh pemanggilan API melewati `src/services/api.js` (dengan `Authorization: Bearer <token>` dari memori jika tersedia).

### A. Autentikasi (`src/services/authService.js`)
1. **`POST /api/v1/auth/login`**
   - Request: `{ "email": "admin@jempolbakery.id", "password": "..." }`
   - Response diharapkan: `{ "data": { "user": { "id": "...", "name": "...", "email": "...", "role": "admin" }, "token": "..." } }`
   - Error `400/401/403`: frontend menampilkan `"Email atau kata sandi salah. Coba lagi."`
2. **`POST /api/v1/auth/logout`**
   - Request: *(tanpa body)*
   - Response diharapkan: `{ "ok": true }`

### B. Produk (`src/services/productService.js`)
1. **`GET /api/v1/produk`**
   - Response diharapkan: `{ "data": [{ "id": "...", "name": "Roti Cokelat", "category": "Roti Manis", "price": 8000, "isFavorite": true, "imageUrl": "...", "description": "..." }] }` *(juga mendukung field alias `nama`, `kategori`, `harga`, `favorit`, `foto`, `deskripsi`)*.
2. **`POST /api/v1/produk`** (`multipart/form-data`)
   - FormData fields: `name`, `category`, `price`, `image` (opsional, JPG/PNG maks. 5 MB)
   - Response diharapkan: `{ "data": { ...produkBaru } }`
3. **`PUT /api/v1/produk/:id`** (`multipart/form-data`)
   - FormData fields: `name`, `category`, `price`, `image` (opsional)
   - Response diharapkan: `{ "data": { ...produkDiperbarui } }`
4. **`DELETE /api/v1/produk/:id`**
   - Response diharapkan: `{ "ok": true }`

### C. Transaksi & Rekap (`src/services/transactionService.js`)
1. **`POST /api/v1/transaksi`**
   - Request: `{ "tanggal": "2026-11-25", "jalur": "Toko", "items": [{ "produk_id": "roti-cokelat", "jumlah": 2 }] }`
   - Response diharapkan: `{ "data": { "id": "...", "tanggal": "...", "jam": "09.15", "jalur": "Toko", "items": [...], "total": 16000 } }` (total dihitung ulang oleh backend).
2. **`GET /api/v1/transaksi?tanggal=YYYY-MM-DD`**
   - Response diharapkan: `{ "data": [ ...daftarTransaksi ] }`
3. **`GET /api/v1/rekap?bulan=YYYY-MM`** (atau `bulan=semua`)
   - Response diharapkan:
     ```json
     {
       "data": {
         "summary": { "pendapatan": 2759000, "jumlahTransaksi": 79, "rotiTerjual": 316 },
         "days": [
           { "tanggal": "2026-11-25", "jumlahTransaksi": 12, "rotiTerjual": 48, "pendapatan": 412000 }
         ]
       }
     }
     ```
4. **`GET /api/v1/rekap?start=YYYY-MM-DD&end=YYYY-MM-DD`** (Dashboard)
   - Response diharapkan: `{ "data": { "summary": { "pendapatan": 0, "jumlahTransaksi": 0, "rotiTerjual": 0 } } }`
5. **`GET /api/v1/rekap/:tanggal`** (Detail Rekap Harian)
   - Response diharapkan:
     ```json
     {
       "data": {
         "summary": { "pendapatan": 412000, "jumlahTransaksi": 12, "rotiTerjual": 48 },
         "perJalur": { "Toko": 190000, "Mobil": 142000, "Online": 80000 },
         "rotiTerjual": [
           { "produk_id": "roti-cokelat", "nama": "Roti Cokelat", "kategori": "Roti Manis", "jumlah": 20, "pendapatan": 160000 }
         ],
         "transaksi": [ ... ]
       }
     }
     ```
6. **`GET /api/v1/rekap/export`** (query `?bulan=...` atau `?tanggal=...`)
   - Response diharapkan: file binary PDF (`responseType: 'blob'`, `application/pdf`).

### D. Ulasan (`src/services/reviewService.js`)
1. **`POST /api/v1/ulasan`**
   - Request: `{ "name": "Anonim", "email": "", "rating": 5, "comment": "..." }`
   - Response diharapkan: `{ "ok": true, "data": { ... } }`
2. **`GET /api/v1/ulasan`**
   - Response diharapkan: `{ "data": [{ "id": "...", "name": "...", "email": "...", "rating": 5, "comment": "...", "createdAt": "2026-11-24" }] }`

### E. Chatbot (`src/services/chatService.js`)
1. **`POST /api/v1/chat`**
   - Request: `{ "message": "Roti manis untuk acara keluarga?" }`
   - Response diharapkan: `{ "data": { "reply": "...", "recommendations": [ ...produkOpsional ] } }`

---

## 6. Bagian yang Masih Memakai Mock (`DUMMY`)

Semua data cadangan diisolasi di `frontend/src/mocks/` (tanpa `localStorage`):

1. **`src/mocks/authMock.js`**: Kredensial login mock (`admin@jempolbakery.id` / `admin123`) saat backend `/api/v1/auth/login` belum aktif.
2. **`src/mocks/products.js`**: 8 produk roti awal disimpan di memori `productService.js` saat backend belum merespons (CRUD di `/admin/produk` tetap tersinkronisasi di memori ke `/katalog` dan `/`).
3. **`src/mocks/transactions.js`**: Data transaksi awal untuk bulan berjalan dan bulan sebelumnya (dipakai oleh `transactionService.js` saat backend belum merespons).
4. **`src/mocks/reviews.js`**: 3 ulasan awal untuk `/admin/ulasan` (ulasan baru dari `/ulasan` otomatis masuk ke store memori).
5. **`src/mocks/faq.js`**: Daftar pertanyaan & jawaban FAQ (termasuk placeholder `[isi dari klien]` untuk jam operasional dan alamat toko).
6. **`src/mocks/chat.js`**: Simulasi balasan Asisten Jempol dengan jeda 1 detik, batasan topik di luar roti/toko, dan simulasi error (`"simulasi error"`).
7. **Aset visual & konten klien**: Foto produk, foto dapur di Beranda, jam operasional, dan alamat lengkap masih menggunakan placeholder kotak/lingkaran madu serta teks `[isi dari klien]` / `[alamat lengkap]`.
