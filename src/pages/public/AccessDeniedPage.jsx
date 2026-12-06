import { Link, useLocation } from 'react-router-dom';
import { Button, StatusNotice } from '../../components/ui';

/**
 * Halaman Akses Ditolak sesuai acuan 16-akses-ditolak saat pengguna belum masuk membuka rute admin.
 */
export default function AccessDeniedPage() {
  const location = useLocation();

  return (
    <StatusNotice
      badge={
        <svg
          width="34"
          height="34"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      }
      title="Akses ditolak"
      description="Halaman ini khusus admin. Silakan masuk terlebih dahulu."
      actions={
        <>
          <Link to="/login" state={{ from: location }}>
            <Button variant="dark">Masuk Admin</Button>
          </Link>
          <Link to="/">
            <Button variant="outline">Ke Beranda</Button>
          </Link>
        </>
      }
    />
  );
}
