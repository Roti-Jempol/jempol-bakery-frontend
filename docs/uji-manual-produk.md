# Uji Manual Fitur Autentikasi & Kelola Produk

Dokumen ini berisi daftar skenario uji manual untuk memverifikasi halaman **Login Admin** (`/login`) dan **Kelola Produk** (`/admin/produk`) beserta sinkronisasinya ke **Katalog Publik** (`/katalog`).

---

## Prasyarat Pengujian

1. Jalankan aplikasi frontend:
   ```powershell
   cd frontend
   npm run dev
   ```
2. Buka aplikasi di browser (default: `http://localhost:5173`).
3. **Kredensial Login Mock (DUMMY)** saat backend belum dijalankan:
   - **Email**: `admin@jempolbakery.id` (atau `admin@jempolbakery`)
   - **Kata sandi**: `admin123`
4. **Catatan Mode Mock**: Selama backend belum terhubung, perubahan tambah/ubah/hapus produk disimpan di memori aplikasi (tanpa `localStorage`) sehingga perubahan langsung terlihat di `/katalog` selama tab browser tidak di-refresh.

---

## A. Skenario Uji Manual Kelola Produk (`/admin/produk`)

| No | Skenario | Langkah Pengujian | Hasil yang Diharapkan |
|----|----------|-------------------|-----------------------|
| 1 | **Tambah produk valid** | 1. Masuk sebagai admin lalu buka `/admin/produk`.<br>2. Klik tombol **+ Tambah Produk**.<br>3. Unggah foto JPG atau PNG berukuran ≤ 5 MB.<br>4. Isi **Nama roti** (mis. `Roti Pandan`), pilih **Kategori** (`Roti Manis`), dan isi **Harga (Rp)** (`8500`).<br>5. Klik **Simpan**. | - Pratinjau foto tampil di dalam kotak unggah.<br>- Helper di bawah kolom harga menampilkan `Format tampil: Rp8.500`.<br>- Modal menutup, Toast sukses muncul (`"Produk baru berhasil ditambahkan."`), daftar produk di tabel termuat ulang dengan data baru.<br>- Buka `/katalog`: produk `Roti Pandan` tampil beserta foto dan harga `Rp8.500`. |
| 2 | **Nama kosong** | 1. Buka modal **Tambah Produk**.<br>2. Kosongkan kolom **Nama roti**, isi **Harga (Rp)** dengan `8000`.<br>3. Klik **Simpan**. | - Pengiriman form dibatalkan di sisi klien.<br>- Kolom **Nama roti** memiliki border merah (`#B43C32`).<br>- Pesan error `"Nama roti wajib diisi."` tampil tepat di bawah kolom **Nama roti**. |
| 3 | **Harga negatif** | 1. Buka modal **Tambah Produk**.<br>2. Isi **Nama roti** (`Roti Uji`), isi **Harga (Rp)** dengan `-5000` (atau `0`).<br>3. Klik **Simpan**. | - Pengiriman form dibatalkan di sisi klien.<br>- Kolom **Harga (Rp)** memiliki border merah.<br>- Pesan error `"Harga harus lebih dari Rp0."` tampil tepat di bawah kolom **Harga (Rp)**. |
| 4 | **Harga huruf** | 1. Buka modal **Tambah Produk**.<br>2. Isi **Nama roti** (`Roti Uji`), isi **Harga (Rp)** dengan huruf atau kombinasi huruf (mis. `abc` atau `8rb`).<br>3. Klik **Simpan**. | - Pengiriman form dibatalkan di sisi klien.<br>- Kolom **Harga (Rp)** memiliki border merah.<br>- Pesan error `"Harga harus berupa angka."` tampil tepat di bawah kolom **Harga (Rp)**. |
| 5 | **Foto > 5 MB** | 1. Buka modal **Tambah Produk**.<br>2. Klik area **Unggah foto (JPG/PNG, maks. 5 MB)** lalu pilih file JPG/PNG berukuran lebih dari 5 MB. | - File ditolak langsung dan pratinjau tidak berubah ke file tersebut.<br>- Kotak unggah berborder merah dan pesan error `"Ukuran foto maksimal 5 MB."` tampil di bawah area unggah.<br>- Form tidak dapat disimpan sebelum foto diganti/dikosongkan dengan file valid. |
| 6 | **Foto format salah** | 1. Buka modal **Tambah Produk**.<br>2. Klik area unggah foto lalu pilih file non-JPG/PNG (mis. `.pdf`, `.webp`, `.gif`, atau `.txt`). | - File ditolak langsung dan pratinjau tidak berubah ke file tersebut.<br>- Kotak unggah berborder merah dan pesan error `"Format foto harus JPG atau PNG."` tampil di bawah area unggah. |
| 7 | **Ubah produk** | 1. Pada tabel `/admin/produk`, klik tombol **Ubah** di baris `Roti Cokelat`.<br>2. Ubah nama/kategori/harga (mis. harga menjadi `8500`) dan/atau ganti foto valid.<br>3. Klik **Simpan**. | - Modal terbuka dengan judul **Ubah Produk** dan kolom terisi data sebelumnya.<br>- Setelah klik **Simpan**, modal menutup, Toast sukses muncul (`"Produk berhasil diperbarui."`), dan tabel termuat ulang dengan data terbaru.<br>- Buka `/katalog`: perubahan pada `Roti Cokelat` langsung terlihat. |
| 8 | **Hapus produk** | 1. Pada tabel `/admin/produk`, klik tombol **Hapus** di baris `Roti Cokelat`.<br>2. Verifikasi teks konfirmasi yang muncul.<br>3. Klik tombol **Hapus** pada dialog konfirmasi. | - `ConfirmDialog` muncul dengan pesan: `"Yakin menghapus Roti Cokelat? Tindakan ini tidak bisa dibatalkan."`<br>- Setelah klik **Hapus**, dialog menutup, Toast sukses muncul (`"Roti Cokelat berhasil dihapus."`), baris hilang dari tabel.<br>- Buka `/katalog`: `Roti Cokelat` tidak lagi tampil. |
| 9 | **Batal hapus produk** | 1. Pada tabel `/admin/produk`, klik tombol **Hapus** di baris produk mana saja.<br>2. Pada `ConfirmDialog`, klik tombol **Batal** (atau **Tutup** / tekan `Escape`). | - Dialog konfirmasi tertutup.<br>- Produk tetap ada di tabel `/admin/produk` dan tetap tampil di `/katalog`. |

---

## B. Ringkasan Skenario Uji Autentikasi (`/login` & Proteksi `/admin/*`)

| No | Skenario | Langkah Pengujian | Hasil yang Diharapkan |
|----|----------|-------------------|-----------------------|
| 1 | **Akses `/admin/*` tanpa login** | Buka langsung `/admin` atau `/admin/produk` sebelum masuk. | Halaman **Akses ditolak** tampil dengan tombol **Masuk Admin** dan **Ke Beranda**. |
| 2 | **Login kolom kosong** | Pada `/login`, kosongkan **Email** dan **Kata sandi**, lalu klik **Masuk**. | Pesan `"Email wajib diisi."` dan `"Kata sandi wajib diisi."` tampil di bawah masing-masing kolom. |
| 3 | **Login kredensial salah** | Pada `/login`, masukkan email/kata sandi yang salah (mis. `salah@jempolbakery.id` / `123456`), klik **Masuk**. | Pesan `"Email atau kata sandi salah. Coba lagi."` tampil dan pengguna tetap di `/login`. |
| 4 | **Login berhasil & Logout** | Masuk dengan kredensial valid, lalu klik **Keluar** di sidebar kiri dan konfirmasi **Ya, Keluar**. | Setelah login diarahkan ke `/admin` (atau URL tujuan sebelumnya). Setelah logout, sesi dibersihkan dan pengguna diarahkan kembali ke `/login`. |
