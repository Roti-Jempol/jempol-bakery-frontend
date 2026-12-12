import { Suspense, useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { ConfirmDialog, Logo, Skeleton } from '../ui';
import { useAuth } from '../../features/auth/useAuth';
import { cn } from '@/lib/utils';

const ADMIN_MENU = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/transaksi', label: 'Catat Transaksi' },
  { to: '/admin/rekap', label: 'Rekap Transaksi' },
  { to: '/admin/produk', label: 'Kelola Produk' },
  { to: '/admin/ulasan', label: 'Ulasan' },
];

/**
 * Tata letak admin dengan sidebar kiri cokelat tua (drawer hamburger di mobile) persis acuan original.
 */
export default function AdminLayout() {
  const { logout, isLoading } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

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
    <div className="flex min-h-screen flex-col bg-cream md:flex-row">
      <a href="#admin-main-content" className="skipLink">
        Lewati ke konten utama
      </a>

      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 bg-brown-dark px-4 py-3 text-cream-card shadow-[0_2px_10px_rgba(55,29,14,0.16)] md:hidden">
        <Logo size="sm" variant="solid" showText textTheme="light" />
        <button
          type="button"
          className={cn(
            'inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-input border border-[rgba(255,240,194,0.35)] bg-transparent text-cream-card transition-colors hover:bg-[rgba(255,240,194,0.12)] cursor-pointer',
            isSidebarOpen && 'invisible pointer-events-none'
          )}
          aria-label="Buka menu admin"
          aria-expanded={isSidebarOpen}
          aria-controls="admin-sidebar"
          onClick={() => setIsSidebarOpen(true)}
        >
          <Menu className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
        </button>
      </header>

      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-[rgba(55,29,14,0.48)] md:hidden"
          aria-hidden="true"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        id="admin-sidebar"
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex h-screen w-[min(290px,85vw)] shrink-0 flex-col overflow-y-auto bg-brown-dark px-4 py-5 text-cream-card transition-transform duration-200 ease-out md:sticky md:top-0 md:z-auto md:w-[240px] md:translate-x-0 md:overflow-visible',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
        aria-label="Navigasi admin"
      >
        <div className="mb-6 flex items-center justify-between gap-2 px-0.5">
          <Logo size="sm" variant="solid" showText textTheme="light" compact />
          <button
            type="button"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-input border border-[rgba(255,240,194,0.35)] bg-transparent text-cream-card transition-colors hover:bg-[rgba(255,240,194,0.12)] md:hidden cursor-pointer"
            aria-label="Tutup menu admin"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Menu admin">
          {ADMIN_MENU.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setIsSidebarOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[38px] items-center rounded-[9px] px-3 py-2 text-[14.5px] tracking-[-0.005em] transition-all duration-150',
                  isActive
                    ? 'bg-gradient-to-b from-[#F6C14B] to-honey font-bold text-brown-darker shadow-[0_2px_8px_rgba(0,0,0,0.18),inset_0_1px_0_rgba(255,255,255,0.36)]'
                    : 'font-semibold text-[rgba(251,235,203,0.86)] hover:bg-[rgba(255,240,194,0.12)] hover:text-cream-card'
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-[rgba(255,240,194,0.14)] pt-3">
          <button
            type="button"
            className="min-h-[38px] w-full rounded-[9px] border-0 bg-transparent px-3 py-2 text-left text-[14.5px] font-semibold tracking-[-0.005em] text-[rgba(251,235,203,0.84)] transition-colors duration-150 hover:bg-[rgba(255,240,194,0.12)] hover:text-cream-card cursor-pointer"
            onClick={() => {
              setIsSidebarOpen(false);
              setConfirmLogout(true);
            }}
          >
            Keluar
          </button>
        </div>
      </aside>

      <main id="admin-main-content" tabIndex={-1} className="min-w-0 flex-1">
        <div className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-5 sm:py-6 md:p-6 lg:px-[clamp(24px,3.2vw,44px)] lg:py-8">
          <Suspense
            fallback={
              <div className="flex flex-col gap-6" role="status" aria-busy="true">
                <div className="flex flex-col gap-2">
                  <Skeleton className="h-9 w-56" />
                  <Skeleton className="h-4 w-72 max-w-full" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <Skeleton className="h-24 w-full rounded-card" />
                  <Skeleton className="h-24 w-full rounded-card" />
                  <Skeleton className="h-24 w-full rounded-card" />
                </div>
                <Skeleton className="h-64 w-full rounded-card" />
              </div>
            }
          >
            <Outlet />
          </Suspense>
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
