import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import ProtectedRoute from './ProtectedRoute';
import HomePage from '../pages/public/HomePage';
import CatalogPage from '../pages/public/CatalogPage';
import FaqPage from '../pages/public/FaqPage';
import ReviewPage from '../pages/public/ReviewPage';
import NotFoundPage from '../pages/public/NotFoundPage';

const AdminLayout = lazy(() => import('../components/layout/AdminLayout'));
const LoginPage = lazy(() => import('../pages/admin/LoginPage'));
const DashboardPage = lazy(() => import('../pages/admin/DashboardPage'));
const RecordTransactionPage = lazy(
  () => import('../pages/admin/RecordTransactionPage')
);
const RecapPage = lazy(() => import('../pages/admin/RecapPage'));
const RecapDetailPage = lazy(() => import('../pages/admin/RecapDetailPage'));
const ManageProductsPage = lazy(
  () => import('../pages/admin/ManageProductsPage')
);
const ReviewsListPage = lazy(() => import('../pages/admin/ReviewsListPage'));

function RouteLoadingFallback() {
  return (
    <div
      className="flex min-h-[60vh] items-center justify-center bg-cream text-[16px] font-bold text-brown-medium"
      role="status"
      aria-live="polite"
    >
      Memuat halaman...
    </div>
  );
}

/**
 * Definisi seluruh rute aplikasi Jempol Bakery (publik, admin terproteksi, dan 404).
 */
export default function AppRoutes() {
  return (
    <Suspense fallback={<RouteLoadingFallback />}>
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
    </Suspense>
  );
}
