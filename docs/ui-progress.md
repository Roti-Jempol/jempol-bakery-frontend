# Progres Perbaikan UI Jempol Bakery

## Tahap 1: Token & Komponen Dasar — SELESAI
- **Token (`src/styles/tokens.css`, `src/styles/global.css`)**:
  - Radius diseragamkan agar lebih kalem (`12px` tombol/input/chip/stepper, `14px` toast/panel, `18px` kartu, `20px` modal/empty/status); lingkaran penuh hanya pada `LogoPlaceholder` dan tombol melayang `ChatWidget`.
  - Ketebalan border dihaluskan (`--border-width: 1.5px`), bayangan dibuat lembut, bobot heading diturunkan ke `800`, dan tinggi baris menjadi `1.55`.
- **Komponen Dasar (`src/components/`)**:
  - `Button`: ukuran & padding seragam (`min-height: 48px`, `padding: 12px 20px`), varian `primary`, `secondary`/`outline`, `dark`, `danger`, plus dukungan prop `loading` dengan spinner serta state `hover`, `focus`, dan `disabled`.
  - `Card`, `Input`/`Select`/`Textarea`, `Chip`, `Stepper`, `SegmentedControl`, `Modal`, `Toast`, `Accordion`, `EmptyState`, `StatusNotice`, `ChatWidget`, `LookerEmbed`: diselaraskan dengan token radius, border `1.5px`, dan bayangan baru.

## Tahap 2: Halaman Customer — SELESAI
- **PublicLayout & ProductCard**: tautan menu aktif diberi sorotan krem madu lembut (`--radius-btn`), bobot judul & harga produk diturunkan ke `800`.
- **Beranda (`BerandaPage`)**: badge hero, kotak foto utama/samping, dan ubin ikon kategori diubah dari lingkaran penuh ke sudut membulat kalem (`10px–20px`); spasi hero dirapikan.
- **Katalog, FAQ, Ulasan**: judul diselaraskan ke bobot `800`, ikon sukses ulasan memakai radius `20px`, dan tombol kirim ulasan memakai state `loading`.

## Tahap 3: Halaman Admin — SELESAI
- **AdminLayout**: menu sidebar & tombol keluar diseragamkan memakai `--radius-btn` (`12px`), border `--border-width` (`1.5px`), dan bobot aktif `800`.
- **Login, Dashboard, Catat Transaksi, Rekap, Detail Rekap, Kelola Produk, Daftar Ulasan**: judul/angka ringkasan diselaraskan ke bobot `800`, bar proporsi jalur memakai `--radius-xs`, serta tombol submit/ekspor PDF memakai prop `loading` bawaan `Button`.
