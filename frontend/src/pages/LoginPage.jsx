import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Button, Card, Input, LogoPlaceholder } from '../components';
import { useAuth } from '../hooks/useAuth';
import styles from './LoginPage.module.css';

/**
 * Halaman Login Admin (/login) sesuai acuan 03-masuk-admin-error / 07-login.
 */
export default function LoginPage() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const targetPath = location.state?.from?.pathname || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');

  if (isAuthenticated) {
    return <Navigate to={targetPath} replace />;
  }

  const validate = () => {
    const nextErrors = {};
    if (!email.trim()) {
      nextErrors.email = 'Email wajib diisi.';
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
      await login({ email: email.trim(), password });
      navigate(targetPath, { replace: true });
    } catch (err) {
      setAuthError(err?.message || 'Email atau kata sandi salah. Coba lagi.');
    }
  };

  return (
    <div className={styles.page}>
      <section className={styles.heroSide} aria-label="Sambutan Admin">
        <div className={styles.heroContent}>
          <LogoPlaceholder size="lg" variant="dashed" />
          <h1 className={styles.heroTitle}>Selamat datang kembali.</h1>
          <p className={styles.heroSubtitle}>
            Masuk untuk mencatat penjualan dan melihat{' '}
            <strong>laporan harian.</strong>
          </p>
        </div>
      </section>

      <main className={styles.formSide}>
        <Card padding="lg" className={styles.formCard}>
          <h2 className={styles.formTitle}>Login Admin</h2>

          <form className={styles.form} onSubmit={handleSubmit} noValidate>
            <Input
              label="Email"
              type="email"
              autoComplete="email"
              placeholder="admin@jempolbakery.id"
              value={email}
              error={fieldErrors.email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: '' }));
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
              disabled={isLoading}
            >
              {isLoading ? 'Memproses...' : 'Masuk'}
            </Button>

            <div className={styles.backRow}>
              <Link to="/" className={styles.backLink}>
                Kembali ke beranda
              </Link>
            </div>
          </form>
        </Card>
      </main>
    </div>
  );
}
