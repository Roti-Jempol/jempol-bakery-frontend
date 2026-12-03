import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { berandaRoti1Img, rotiCokelatImg } from '../../assets';
import { Button, Card, Input, Logo } from '../../components/ui';
import { useAuth } from '../../features/auth/useAuth';
import styles from './LoginPage.module.css';

/**
 * Halaman Login Admin (/login) sesuai acuan 03-masuk-admin-error / 07-login.
 */
export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const targetPath = location.state?.from?.pathname || '/admin';

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={targetPath} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!identifier.trim()) {
      nextErrors.identifier = 'Email atau username wajib diisi.';
    }
    if (!password) {
      nextErrors.password = 'Kata sandi wajib diisi.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setAuthError('');

    if (!validate()) return;

    try {
      await login({ identifier: identifier.trim(), password });
      navigate(targetPath, { replace: true });
    } catch (err) {
      setAuthError(err?.message || 'Email atau kata sandi salah. Coba lagi.');
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.heroSide} aria-label="Sambutan Admin">
        <div className={styles.heroContent}>
          <div className={styles.brandTop}>
            <Logo size="md" showText />
            <span className={styles.portalBadge}>Portal Pengelola</span>
          </div>

          <div className={styles.heroCopy}>
            <h1 className={styles.heroTitle}>Selamat datang kembali.</h1>
            <p className={styles.heroSubtitle}>
              Masuk untuk mencatat penjualan dan melihat{' '}
              <strong>laporan harian.</strong>
            </p>
          </div>

          <div className={styles.heroPreview} aria-hidden="true">
            <div className={styles.previewMain}>
              <img
                src={berandaRoti1Img}
                alt=""
                className={styles.previewImg}
              />
              <div className={styles.previewOverlay}>
                <span className={styles.previewTag}>Dapur Segar · Samarinda</span>
                <span className={styles.previewTitle}>
                  Pencatatan penjualan & stok roti dalam satu tempat
                </span>
              </div>
            </div>
            <div className={styles.previewSide}>
              <img
                src={rotiCokelatImg}
                alt=""
                className={styles.previewImg}
              />
            </div>
          </div>
        </div>
      </section>

      <main className={styles.formSide}>
        <Card padding="lg" className={styles.formCard}>
          <div className={styles.formHeader}>
            <span className={styles.formEyebrow}>Akses Pengelola</span>
            <h2 className={styles.formTitle}>Login Admin</h2>
            <p className={styles.formSubtitle}>
              Masukkan akun admin Jempol Bakery untuk melanjutkan.
            </p>
          </div>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Input
              label="Email atau Username"
              type="text"
              autoComplete="username"
              placeholder="admin atau admin@jempolbakery.id"
              value={identifier}
              error={fieldErrors.identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (fieldErrors.identifier) {
                  setFieldErrors((prev) => ({ ...prev, identifier: '' }));
                }
                if (authError) setAuthError('');
              }}
            />

            <Input
              label="Kata sandi"
              type="password"
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={password}
              error={fieldErrors.password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: '' }));
                }
                if (authError) setAuthError('');
              }}
            />

            {authError && (
              <p className={styles.authError} role="alert">
                {authError}
              </p>
            )}

            <Button
              type="submit"
              variant="dark"
              fullWidth
              loading={isLoading}
            >
              {isLoading ? 'Memproses...' : 'Masuk'}
            </Button>

            <div className={styles.backRow}>
              <Link to="/" className={styles.backLink}>
                ← Kembali ke beranda
              </Link>
            </div>
          </form>
        </Card>
      </main>
    </div>
  );
}
