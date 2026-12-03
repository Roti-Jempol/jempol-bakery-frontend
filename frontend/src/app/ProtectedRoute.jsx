import { Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import PublicLayout from '../components/layout/PublicLayout';
import AccessDeniedPage from '../pages/public/AccessDeniedPage';

/**
 * Penjaga rute admin: menampilkan halaman Akses Ditolak (desain 16) jika pengguna belum masuk.
 */
export default function ProtectedRoute() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return (
      <PublicLayout>
        <AccessDeniedPage />
      </PublicLayout>
    );
  }

  return <Outlet />;
}
