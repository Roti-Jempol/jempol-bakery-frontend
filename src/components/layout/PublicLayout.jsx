import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { Logo } from '../ui';
import ChatWidget from '../../features/chatbot/ChatWidget';
import { cn } from '@/lib/utils';

const PUBLIC_NAV_ITEMS = [
  { to: '/', label: 'Beranda', end: true },
  { to: '/katalog', label: 'Katalog' },
  { to: '/faq', label: 'FAQ' },
  { to: '/ulasan', label: 'Beri Ulasan' },
];

/**
 * Tata letak publik untuk pelanggan: navbar atas responsif, area konten, footer, dan ChatWidget.
 */
export default function PublicLayout({ children = null }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    setIsMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!isMenuOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isMenuOpen]);

  return (
    <div className="flex min-h-screen flex-col bg-cream">
      <a href="#public-main-content" className="skipLink">
        Lewati ke konten utama
      </a>

      {isMenuOpen && (
        <div
          className="fixed inset-0 z-30 bg-[rgba(55,29,14,0.35)] md:hidden"
          aria-hidden="true"
          onClick={() => setIsMenuOpen(false)}
        />
      )}

      <header className="sticky top-0 z-40 border-b border-cream-border bg-cream/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-4 px-4 py-3 sm:px-5 sm:py-4 md:gap-6 md:px-8 md:py-5">
          <Link
            to="/"
            className="inline-flex items-center rounded-[14px]"
            aria-label="Beranda Jempol Bakery"
            onClick={() => setIsMenuOpen(false)}
          >
            <Logo size="sm" variant="dashed" showText textTheme="dark" />
          </Link>

          <button
            type="button"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-input border border-brown-medium/30 bg-cream-card text-brown-dark shadow-card-sm transition-colors hover:border-honey-border hover:bg-honey-pale md:hidden cursor-pointer"
            aria-label={isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
            aria-expanded={isMenuOpen}
            aria-controls="public-nav"
            onClick={() => setIsMenuOpen((prev) => !prev)}
          >
            {isMenuOpen ? (
              <X className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5 stroke-[2.2]" aria-hidden="true" />
            )}
          </button>

          <nav
            id="public-nav"
            className={cn(
              'absolute inset-x-0 top-full z-40 flex-col items-stretch gap-1.5 border-b border-cream-border bg-cream px-4 pb-4 pt-3 shadow-[0_14px_30px_rgba(55,29,14,0.14)] sm:px-5',
              'md:static md:inset-auto md:z-auto md:flex md:flex-row md:items-center md:gap-6 md:border-b-0 md:bg-transparent md:p-0 md:shadow-none',
              isMenuOpen ? 'flex' : 'hidden md:flex'
            )}
            aria-label="Navigasi utama"
          >
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-[44px] items-center rounded-input px-3.5 py-2.5 text-[16px] transition-colors duration-150 md:min-h-[40px] md:rounded-btn md:px-3 md:py-2 md:text-[17px]',
                    isActive
                      ? 'bg-honey-pale font-extrabold text-brown-dark'
                      : 'font-bold text-brown-medium hover:bg-cream-dark/70 hover:text-brown-dark'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main id="public-main-content" tabIndex={-1} className="flex-1">
        <div className="mx-auto max-w-[1240px] px-4 pb-[112px] pt-5 sm:px-5 sm:pt-6 md:px-8 md:pb-16 md:pt-8">
          {children ?? <Outlet />}
        </div>
      </main>

      <footer className="mt-auto bg-brown-dark text-cream-card">
        <div className="mx-auto max-w-[1240px] px-4 py-8 sm:px-5 sm:py-10 md:px-8 md:pb-8 md:pt-12">
          <div className="grid grid-cols-1 gap-6 border-b border-[rgba(234,211,168,0.25)] pb-8 sm:grid-cols-2 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:gap-8">
            <div className="flex flex-col items-start gap-4">
              <Logo size="sm" variant="solid" showText textTheme="light" />
              <p className="text-[15px] text-cream-dark">
                Kebaikan rumahan di setiap gigitan.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="mb-1 text-[17px] font-extrabold text-cream-card">
                Jam operasional
              </h3>
              <p className="text-[15px] text-cream-dark">06.30 – 21.00 WITA</p>
              <p className="text-[15px] text-cream-dark">
                Mengikuti jadwal tiap cabang &amp; lapak
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="mb-1 text-[17px] font-extrabold text-cream-card">
                Lokasi
              </h3>
              <p className="text-[15px] text-cream-dark">
                Samarinda, Kalimantan Timur
              </p>
              <p className="text-[15px] text-cream-dark">
                Gn. Lingai, Mangkupalas, Vorvoo, Wijaya Kusuma
              </p>
            </div>

            <div className="flex flex-col gap-2">
              <h3 className="mb-1 text-[17px] font-extrabold text-cream-card">
                Hubungi kami
              </h3>
              <p className="text-[15px] text-cream-dark">
                Instagram @jempolbakery.smd
              </p>
              <p className="text-[15px] text-cream-dark">
                WhatsApp 082323625549
              </p>
            </div>
          </div>

          <div className="pt-6 text-[15px] text-cream-dark">
            <p>© 2026 Jempol Bakery. Diracik dengan sepenuh hati.</p>
          </div>
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}
