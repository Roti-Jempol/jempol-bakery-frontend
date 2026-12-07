import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { AuthContext } from './AuthContext';
import { getCurrentAdmin, loginAdmin, logoutAdmin } from './authService';
import {
  setAuthToken,
  setUnauthorizedHandler,
  USE_MOCK_FALLBACK,
} from '../../services/api';

const SESSION_STORAGE_KEY = 'jempol_admin_session';

function readStoredSession() {
  try {
    const raw = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.token && parsed.user) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredSession(session) {
  try {
    if (!session?.token || !session?.user) return;
    window.sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

function clearStoredSession() {
  try {
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Abaikan jika sessionStorage tidak tersedia
  }
}

/**
 * Provider autentikasi (memori + sessionStorage agar tahan refresh F5 & auto-logout saat 401).
 */
export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    const stored = readStoredSession();
    if (stored?.token && stored?.user) {
      setAuthToken(stored.token);
      return stored;
    }
    return null;
  });
  const [isLoading, setIsLoading] = useState(false);

  const initialSessionRef = useRef(session);
  const hasNotifiedExpiredRef = useRef(false);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      clearStoredSession();
      setAuthToken(null);
      setSession(null);
      if (!hasNotifiedExpiredRef.current) {
        hasNotifiedExpiredRef.current = true;
        toast.error('Sesi admin berakhir. Silakan masuk kembali.');
      }
    });

    return () => setUnauthorizedHandler(null);
  }, []);

  useEffect(() => {
    const initialSession = initialSessionRef.current;
    if (!initialSession?.token || initialSession.isMock) return undefined;

    let isCancelled = false;

    getCurrentAdmin()
      .then((admin) => {
        if (isCancelled || !admin) return;
        const normalizedUser = {
          ...admin,
          name:
            admin.name ??
            admin.username ??
            initialSession.user?.name ??
            'Admin Jempol Bakery',
        };
        const nextSession = {
          ...initialSession,
          user: normalizedUser,
        };
        writeStoredSession(nextSession);
        setSession(nextSession);
      })
      .catch((error) => {
        if (isCancelled) return;
        const status = error?.response?.status;
        if (
          status === 401 ||
          status === 403 ||
          (!error?.response && !USE_MOCK_FALLBACK)
        ) {
          clearStoredSession();
          setAuthToken(null);
          setSession(null);
        }
      });

    return () => {
      isCancelled = true;
    };
  }, []);

  const login = useCallback(async ({ identifier, email, password }) => {
    setIsLoading(true);
    try {
      const result = await loginAdmin({ identifier, email, password });
      const nextSession = {
        token: result.token,
        user: result.user,
        isMock: Boolean(result.isMock),
      };
      writeStoredSession(nextSession);
      setAuthToken(result.token);
      hasNotifiedExpiredRef.current = false;
      setSession(nextSession);
      return result.user;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await logoutAdmin();
    } finally {
      clearStoredSession();
      setAuthToken(null);
      setSession(null);
      setIsLoading(false);
    }
  }, []);

  const user = session?.user ?? null;

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isLoading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
