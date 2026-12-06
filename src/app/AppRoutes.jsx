import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import AdminLayout from '../components/layout/AdminLayout';
import ProtectedRoute from './ProtectedRoute';
import HomePage from '../pages/public/HomePage';
import CatalogPage from '../pages/public/CatalogPage';
import FaqPage from '../pages/public/FaqPage';
import ReviewPage from '../pages/public/ReviewPage';
import NotFoundPage from '../pages/public/NotFoundPage';
import LoginPage from '../pages/admin/LoginPage';
import DashboardPage from '../pages/admin/DashboardPage';
import RecordTransactionPage from '../pages/admin/RecordTransactionPage';
import RecapPage from '../pages/admin/RecapPage';
import RecapDetailPage from '../pages/admin/RecapDetailPage';
import ManageProductsPage from '../pages/admin/ManageProductsPage';
import ReviewsListPage from '../pages/admin/ReviewsListPage';

/**
 * Definisi seluruh rute aplikasi Jempol Bakery (publik, admin terproteksi, dan 404).
 */
export default function AppRoutes() {
  return (
    <Routes>
      {/* Rute Publik */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/katalog" element={<CatalogPage />} />
        <Route path="/faq" element={<FaqPage />} />
        <Route path="/ulasan" element={<ReviewPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Rute Autentikasi */}
      <Route path="/login" element={<LoginPage />} />

      {/* Rute Admin Terproteksi */}
      <Route element={<ProtectedRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="transaksi" element={<RecordTransactionPage />} />
          <Route path="rekap" element={<RecapPage />} />
          <Route path="rekap/:tanggal" element={<RecapDetailPage />} />
          <Route path="produk" element={<ManageProductsPage />} />
          <Route path="ulasan" element={<ReviewsListPage />} />
        </Route>
      </Route>
    </Routes>
  );
}
