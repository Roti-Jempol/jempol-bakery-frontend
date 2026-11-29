import { useContext } from 'react';
import { AuthContext } from './AuthContext';

/**
 * Hook untuk mengakses status login admin serta fungsi login dan logout.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return context;
}
