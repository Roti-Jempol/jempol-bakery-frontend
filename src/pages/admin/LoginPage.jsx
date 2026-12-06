import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ilustrasiKeranjangRotiImg,
  ilustrasiRotiMelayangImg,
} from '../../assets';
import { Button, Input, Logo } from '../../components/ui';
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
      <div className={styles.shell}>
        <section className={styles.visualSide} aria-hidden="true">
          <div className={styles.floatingWrap}>
            <img
              src={ilustrasiRotiMelayangImg}
              alt=""
              className={styles.floatImg}
            />
            <img
              src={ilustrasiKeranjangRotiImg}
              alt=""
              className={styles.basketImg}
            />
          </div>
        </section>

        <main className={styles.content}>
          <div className={styles.brand}>
            <Logo size="md" variant="solid" showText />
          </div>

          <div className={styles.panel}>
            <h1 className={styles.title}>Login Admin</h1>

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

              <Button type="submit" variant="dark" fullWidth loading={isLoading}>
                {isLoading ? 'Memproses...' : 'Masuk'}
              </Button>
            </form>
          </div>

          <Link to="/" className={styles.backLink}>
            Kembali ke beranda
          </Link>
        </main>
      </div>
    </div>
  );
}
