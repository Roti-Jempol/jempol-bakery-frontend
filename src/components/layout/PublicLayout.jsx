import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Button, Logo } from '../ui';
import ChatWidget from '../../features/chatbot/ChatWidget';
import { useChat } from '../../features/chatbot/useChat';
import styles from './PublicLayout.module.css';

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
  const { openChat } = useChat();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleOpenChat = () => {
    setIsMenuOpen(false);
    openChat();
  };

  return (
    <div className={styles.shell}>
      <a href="#public-main-content" className="skipLink">
        Lewati ke konten utama
      </a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerBar}>
            <Link
              to="/"
              className={styles.brandLink}
              aria-label="Beranda Jempol Bakery"
              onClick={() => setIsMenuOpen(false)}
            >
              <Logo size="sm" variant="dashed" showText textTheme="dark" />
            </Link>

            <button
              type="button"
              className={styles.menuToggle}
              aria-label={isMenuOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
              aria-expanded={isMenuOpen}
              aria-controls="public-nav"
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              {isMenuOpen ? '✕' : '☰'}
            </button>
          </div>

          <nav
            id="public-nav"
            className={[styles.nav, isMenuOpen ? styles.navOpen : '']
              .filter(Boolean)
              .join(' ')}
            aria-label="Navigasi utama"
          >
            {PUBLIC_NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  [styles.navLink, isActive ? styles.navLinkActive : '']
                    .filter(Boolean)
                    .join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Button variant="dark" size="sm" onClick={handleOpenChat}>
              Tanya Chatbot
            </Button>
          </nav>
        </div>
      </header>

      <main id="public-main-content" tabIndex={-1} className={styles.main}>
        <div className={styles.container}>{children ?? <Outlet />}</div>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerGrid}>
            <div className={styles.footerBrand}>
              <Logo size="sm" variant="solid" showText textTheme="light" />
              <p className={styles.footerTagline}>
                Kebaikan rumahan di setiap gigitan.
              </p>
            </div>

            <div className={styles.footerCol}>
              <h3 className={styles.footerHeading}>Jam operasional</h3>
              <p className={styles.footerText}>06.30 – 21.00 WITA</p>
              <p className={styles.footerText}>Mengikuti jadwal tiap cabang &amp; lapak</p>
            </div>

            <div className={styles.footerCol}>
              <h3 className={styles.footerHeading}>Lokasi</h3>
              <p className={styles.footerText}>Samarinda, Kalimantan Timur</p>
              <p className={styles.footerText}>
                Gn. Lingai, Mangkupalas, Vorvoo, Wijaya Kusuma
              </p>
            </div>

            <div className={styles.footerCol}>
              <h3 className={styles.footerHeading}>Hubungi kami</h3>
              <p className={styles.footerText}>Instagram @jempolbakery.smd</p>
              <p className={styles.footerText}>WhatsApp 082323625549</p>
            </div>
          </div>

          <div className={styles.footerBottom}>
            <p>© 2026 Jempol Bakery. Diracik dengan sepenuh hati.</p>
          </div>
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}
