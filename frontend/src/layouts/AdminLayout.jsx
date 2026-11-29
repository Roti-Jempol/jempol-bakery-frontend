import { useEffect, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { ConfirmDialog, LogoPlaceholder } from '../components';
import { useAuth } from '../hooks/useAuth';
import styles from './AdminLayout.module.css';

const ADMIN_MENU = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/transaksi', label: 'Catat Transaksi' },
  { to: '/admin/rekap', label: 'Rekap Transaksi' },
  { to: '/admin/produk', label: 'Kelola Produk' },
  { to: '/admin/ulasan', label: 'Ulasan' },
];

/**
 * Tata letak admin dengan sidebar kiri cokelat tua (drawer hamburger di mobile) dan area kerja.
 */
export default function AdminLayout() {
  const { logout, isLoading } = useAuth();
  const navigate = useNavigate();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isSidebarOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isSidebarOpen]);

  const handleConfirmLogout = async () => {
    await logout();
    setConfirmLogout(false);
    setIsSidebarOpen(false);
    navigate('/login', { replace: true });
  };

  return (
    <div className={styles.shell}>
      <a href="#admin-main-content" className="skipLink">
        Lewati ke konten utama
      </a>

      <header className={styles.mobileHeader}>
        <LogoPlaceholder size="sm" variant="solid" showText textTheme="light" />
        <button
          type="button"
          className={styles.menuToggle}
          aria-label={isSidebarOpen ? 'Tutup menu admin' : 'Buka menu admin'}
          aria-expanded={isSidebarOpen}
          aria-controls="admin-sidebar"
          onClick={() => setIsSidebarOpen((prev) => !prev)}
        >
          {isSidebarOpen ? '✕' : '☰'}
        </button>
      </header>

      {isSidebarOpen && (
        <div
          className={styles.drawerBackdrop}
          aria-hidden="true"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        id="admin-sidebar"
        className={[styles.sidebar, isSidebarOpen ? styles.sidebarOpen : '']
          .filter(Boolean)
          .join(' ')}
        aria-label="Navigasi admin"
      >
        <div className={styles.sidebarTop}>
          <LogoPlaceholder size="sm" variant="solid" showText textTheme="light" />
          <button
            type="button"
            className={styles.drawerClose}
            aria-label="Tutup menu admin"
            onClick={() => setIsSidebarOpen(false)}
          >
            ✕
          </button>
        </div>

        <nav className={styles.nav} aria-label="Menu admin">
          {ADMIN_MENU.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setIsSidebarOpen(false)}
              className={({ isActive }) =>
                [styles.menuItem, isActive ? styles.menuItemActive : '']
                  .filter(Boolean)
                  .join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.sidebarBottom}>
          <button
            type="button"
            className={styles.logoutBtn}
            onClick={() => {
              setIsSidebarOpen(false);
              setConfirmLogout(true);
            }}
          >
            Keluar
          </button>
        </div>
      </aside>

      <main id="admin-main-content" tabIndex={-1} className={styles.main}>
        <div className={styles.content}>
          <Outlet />
        </div>
      </main>

      <ConfirmDialog
        isOpen={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        onConfirm={handleConfirmLogout}
        title="Keluar dari Admin?"
        message="Kamu akan keluar dari sesi admin dan diarahkan ke halaman masuk."
        confirmLabel="Ya, Keluar"
        cancelLabel="Batal"
        confirmVariant="dark"
        isLoading={isLoading}
      />
    </div>
  );
}
