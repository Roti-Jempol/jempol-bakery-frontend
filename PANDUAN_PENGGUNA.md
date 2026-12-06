# Panduan Penggunaan Website Jempol Bakery

Panduan singkat ini disusun untuk pemilik usaha (**Ibu Silviana**) dan karyawan **Jempol Bakery** dalam mengoperasikan website publik maupun halaman pengelola (Admin).

---

## A. Halaman Publik (Untuk Pelanggan)

1. **Beranda (`/`)**
   - Menampilkan pengenalan Jempol Bakery, kategori roti (`Semua Roti`, `Roti Manis`, `Roti Gurih`, `Roti Tawar`), dan 4 roti favorit pelanggan.
   - Klik **Lihat Katalog** untuk membuka seluruh daftar roti.
2. **Katalog Roti (`/katalog`)**
   - Ketik nama roti pada kotak **Cari roti...** atau klik tombol kategori untuk menyaring produk beserta harganya.
3. **Pertanyaan Umum / FAQ (`/faq`)**
   - Klik salah satu pertanyaan untuk melihat jawabannya (jam buka, lokasi, cara pesan, layanan mobil keliling, dan cara memberi ulasan).
4. **Asisten Jempol / Chatbot**
   - Klik tombol **Tanya Chatbot** (di bagian atas halaman atau ikon bulat di kanan bawah).
   - Ketik pertanyaan seputar varian roti, harga, atau rekomendasi (misalnya *"Rekomendasi roti manis"*), lalu klik **Kirim**.
5. **Beri Ulasan (`/ulasan`)**
   - Pelanggan dapat mengisi nama (opsional), email (opsional), memilih rating bintang (`1–5`), menuliskan ulasan, lalu menekan **Kirim Ulasan**.
   - Ulasan hanya tersimpan untuk dibaca oleh Admin (tidak ditampilkan ke publik).

---

## B. Halaman Admin (Untuk Pemilik & Karyawan)

### 1. Masuk ke Akun Admin (`/login`)
1. Buka alamat `/login`.
2. Masukkan **Email atau Username** serta **Kata sandi** admin.
3. Klik **Masuk**. Jika berhasil, Anda langsung diarahkan ke halaman **Dashboard**.
4. Untuk keluar dari sistem, klik **Keluar** pada bagian bawah menu samping kiri.

### 2. Dashboard (`/admin`)
- Menampilkan ringkasan **Pendapatan periode ini**, **Jumlah transaksi**, dan **Roti terjual**.
- Gunakan kolom **Dari tanggal** dan **Sampai tanggal** di kanan atas untuk memilih rentang tanggal yang ingin dilihat.
- Di bagian bawah tersedia area grafik **Looker Studio** untuk memantau tren penjualan.

### 3. Catat Transaksi Harian (`/admin/transaksi`)
1. Pilih **Tanggal** transaksi (bawaan otomatis hari ini).
2. Pilih **Jalur penjualan**: `Toko`, `Mobil` (mobil keliling), atau `Online`.
3. Pada daftar roti, tekan tombol **`+`** dan **`-`** untuk mengatur jumlah tiap roti yang terjual.
4. Periksa bagian **Ringkasan** di sebelah kanan untuk memastikan daftar item dan **Total** rupiah sudah benar.
5. Klik **Simpan Transaksi**. Data transaksi langsung tercatat dan tampil di tabel **Transaksi Hari Ini** di bagian bawah.

### 4. Rekap Transaksi & Ekspor PDF (`/admin/rekap` dan `/admin/rekap/:tanggal`)
1. Buka menu **Rekap Transaksi** untuk melihat ringkasan per bulan.
2. Pilih bulan melalui dropdown filter (atau pilih **Semua** untuk keseluruhan).
3. Klik **Lihat Detail** pada salah satu tanggal (atau klik **Detail Harian**) untuk melihat:
   - Pendapatan terpisah per jalur (`Toko`, `Mobil`, `Online`).
   - Daftar roti terjual dan rincian transaksi per jam.
4. Pada halaman Detail Harian, Anda dapat berpindah tanggal menggunakan pemilih **Tanggal** di kanan atas dan memfilter tabel berdasarkan **Jalur** (`Semua`, `Toko`, `Mobil`, `Online`).
5. Klik **Ekspor PDF** untuk mengunduh laporan rekap dalam format PDF.

### 5. Kelola Produk (`/admin/produk`)
- **Tambah Produk**: Klik **+ Tambah Produk**, isi **Nama roti** (tanpa angka), pilih **Kategori**, masukkan **Harga** (hanya angka, otomatis berformat `Rp` dan titik ribuan), unggah **Foto roti** (JPG/PNG maksimal 5 MB, opsional), lalu klik **Simpan**.
- **Ubah Produk**: Klik **Ubah** pada baris produk, perbarui data yang diperlukan, lalu klik **Simpan**.
- **Hapus Produk**: Klik **Hapus**, lalu konfirmasi pada jendela pop-up untuk menghapus produk dari katalog.

### 6. Daftar Ulasan (`/admin/ulasan`)
- Menampilkan seluruh masukan pelanggan beserta rating bintang.
- Gunakan pilihan urutan di kanan atas (**Terbaru** / **Terlama**) untuk menyortir ulasan masuk.
