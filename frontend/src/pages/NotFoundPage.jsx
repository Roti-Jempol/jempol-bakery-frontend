import { Link } from 'react-router-dom';
import { Button } from '../components';
import StatusNotice from '../components/StatusNotice';

/**
 * Halaman 404 (*) sesuai acuan 15-404.
 */
export default function NotFoundPage() {
  return (
    <StatusNotice
      badge="404"
      title="Halaman tidak ditemukan"
      description="Alamat yang kamu tuju tidak ada atau sudah dipindahkan."
      actions={
        <>
          <Link to="/katalog">
            <Button variant="dark">Lihat Katalog</Button>
          </Link>
          <Link to="/">
            <Button variant="outline">Ke Beranda</Button>
          </Link>
        </>
      }
    />
  );
}
