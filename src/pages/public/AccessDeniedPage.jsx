import { Link, useLocation } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { Button, StatusNotice } from '../../components/ui';

/**
 * Halaman Akses Ditolak sesuai acuan 16-akses-ditolak saat pengguna belum masuk membuka rute admin.
 */
export default function AccessDeniedPage() {
  const location = useLocation();

  return (
    <StatusNotice
      badge={<Lock className="h-8 w-8 stroke-[2]" />}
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
