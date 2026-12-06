import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import {
  ilustrasiKeranjangRotiImg,
  ilustrasiRotiMelayangImg,
} from '../../assets';
import { Button, Input, Logo } from '../../components/ui';
import { useAuth } from '../../features/auth/useAuth';

/**
 * Halaman Login Admin (/login) dengan full Tailwind CSS sesuai tampilan acuan.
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
    <div className="flex min-h-screen items-center justify-center border-t-[6px] border-t-honey bg-cream px-6 py-8">
      <div className="grid w-full max-w-[420px] grid-cols-1 items-center gap-6 min-[861px]:max-w-[960px] min-[861px]:grid-cols-[1fr_400px] min-[861px]:gap-[clamp(32px,5vw,72px)]">
        <section
          className="hidden items-center justify-center min-[481px]:flex"
          aria-hidden="true"
        >
          <div className="relative flex min-h-[220px] w-full max-w-[300px] items-center justify-center min-[861px]:min-h-[360px] min-[861px]:max-w-[440px]">
            <img
              src={ilustrasiRotiMelayangImg}
              alt=""
              className="absolute left-0 top-0 z-[1] h-auto w-[120px] animate-float-alt drop-shadow-[0_14px_18px_rgba(55,29,14,0.12)] motion-reduce:animate-none min-[861px]:w-[clamp(140px,16vw,190px)]"
            />
            <img
              src={ilustrasiKeranjangRotiImg}
              alt=""
              className="relative z-[2] h-auto w-[240px] translate-x-[18px] translate-y-[16px] animate-float-slow drop-shadow-[0_18px_24px_rgba(55,29,14,0.14)] motion-reduce:animate-none min-[861px]:w-[min(100%,360px)]"
            />
          </div>
        </section>

        <main className="flex w-full flex-col items-center gap-5">
          <div>
            <Logo size="md" variant="solid" showText />
          </div>

          <div className="w-full rounded-card border border-cream-border bg-cream-card p-6 min-[481px]:p-8">
            <h1 className="mb-5 text-[22px] font-extrabold text-brown-darker">
              Login Admin
            </h1>

            <form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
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
                <p
                  className="rounded-[9px] border border-[rgba(180,60,50,0.32)] bg-status-error-bg px-[14px] py-[10px] text-[13.5px] font-bold text-status-error"
                  role="alert"
                >
                  {authError}
                </p>
              )}

              <Button type="submit" variant="dark" fullWidth loading={isLoading}>
                {isLoading ? 'Memproses...' : 'Masuk'}
              </Button>
            </form>
          </div>

          <Link
            to="/"
            className="rounded-xs px-3 py-1.5 text-[14px] font-semibold text-brown-medium hover:text-brown-darker hover:underline hover:underline-offset-4"
          >
            Kembali ke beranda
          </Link>
        </main>
      </div>
    </div>
  );
}
