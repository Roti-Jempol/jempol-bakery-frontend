import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import AdminLayout from '../layouts/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import BerandaPage from '../pages/BerandaPage';
import KatalogPage from '../pages/KatalogPage';
import FaqPage from '../pages/FaqPage';
import UlasanPage from '../pages/UlasanPage';
import NotFoundPage from '../pages/NotFoundPage';
import LoginPage from '../pages/LoginPage';
import DashboardPage from '../pages/DashboardPage';
import CatatTransaksiPage from '../pages/CatatTransaksiPage';
import RekapBulananPage from '../pages/RekapBulananPage';
import DetailRekapPage from '../pages/DetailRekapPage';
import KelolaProdukPage from '../pages/KelolaProdukPage';
import DaftarUlasanPage from '../pages/DaftarUlasanPage';

/**
 * Definisi seluruh rute aplikasi Jempol Bakery (publik, admin terproteksi, 404, dan galeri komponen).
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Rute Publik */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<BerandaPage />} />
        <Route path="/katalog" element={<KatalogPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/ulasan" element={<UlasanPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Rute Autentikasi */}
      <Route path="/login" element={<LoginPage />} />

      {/* Rute Admin Terproteksi */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="transaksi" element={<CatatTransaksiPage />} />
          <Route path="rekap" element={<RekapBulananPage />} />
          <Route path="rekap/:tanggal" element={<DetailRekapPage />} />
          <Route path="produk" element={<KelolaProdukPage />} />
          <Route path="ulasan" element={<DaftarUlasanPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
