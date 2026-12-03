import { useState, useCallback } from 'react';
import { AuthContext } from './AuthContext';
import { loginAdmin, logoutAdmin } from '../services/authService';
import { setAuthToken } from '../services/api';

/**
 * Provider autentikasi (state memori + terhubung ke authService).
 * Tidak menyimpan token/data bisnis di localStorage.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const login = useCallback(async ({ identifier, email, password }) => {
    setIsLoading(true);
    try {
      const result = await loginAdmin({ identifier, email, password });
      setAuthToken(result.token);
      setUser(result.user);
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
      setAuthToken(null);
      setUser(null);
      setIsLoading(false);
    }
  }, []);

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
