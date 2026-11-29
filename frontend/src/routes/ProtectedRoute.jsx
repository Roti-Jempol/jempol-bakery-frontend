import { Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import PublicLayout from '../layouts/PublicLayout';
import AccessDeniedPage from '../pages/AccessDeniedPage';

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
