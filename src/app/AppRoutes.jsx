import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import PublicLayout from '../components/layout/PublicLayout';
import { Skeleton } from '../components/ui';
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
      className="min-h-screen bg-cream px-4 py-8 sm:px-8"
      role="status"
      aria-busy="true"
    >
      <div className="mx-auto flex max-w-[1240px] flex-col gap-6">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="h-5 w-80 max-w-full" />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-28 w-full rounded-card" />
          <Skeleton className="h-28 w-full rounded-card" />
        </div>
        <Skeleton className="h-64 w-full rounded-card" />
      </div>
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
