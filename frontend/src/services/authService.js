import api from './api';
import {
  DUMMY_ADMIN_USER,
  DUMMY_AUTH_TOKEN,
  DUMMY_VALID_EMAILS,
  DUMMY_VALID_PASSWORD,
} from '../mocks/authMock';

const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_API !== 'false';
const INVALID_CREDENTIALS_MESSAGE = 'Email atau kata sandi salah. Coba lagi.';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mengirim kredensial login ke POST /api/v1/auth/login dengan cadangan mock saat backend belum siap.
 * @param {{ email: string, password: string }} credentials
 * @returns {Promise<{ user: object, token: string, isMock: boolean }>}
 */
export async function loginAdmin({ email, password }) {
  try {
    const response = await api.post('/api/v1/auth/login', { email, password });
    const data = response.data?.data ?? response.data ?? {};
    return {
      user: data.user ?? { email, role: 'admin', name: 'Admin Jempol Bakery' },
      token: data.token ?? data.accessToken ?? null,
      isMock: false,
    };
  } catch (error) {
    // Jika server merespons 400/401/403, tampilkan pesan kredensial salah sesuai desain.
    if (error?.response) {
      const status = error.response.status;
      if (status === 400 || status === 401 || status === 403) {
        throw new Error(INVALID_CREDENTIALS_MESSAGE);
      }
      throw new Error(error.friendlyMessage || INVALID_CREDENTIALS_MESSAGE);
    }

    if (USE_MOCK_AUTH) {
      await delay(500);
      const normalizedEmail = email.trim().toLowerCase();
      if (
        DUMMY_VALID_EMAILS.includes(normalizedEmail) &&
        password === DUMMY_VALID_PASSWORD
      ) {
        return {
          user: { ...DUMMY_ADMIN_USER, email: normalizedEmail },
          token: DUMMY_AUTH_TOKEN,
          isMock: true,
        };
      }
      throw new Error(INVALID_CREDENTIALS_MESSAGE);
    }

    throw new Error(
      error?.friendlyMessage || 'Gagal menghubungi server. Silakan coba lagi.'
    );
  }
}

/**
 * Mengakhiri sesi admin melalui POST /api/v1/auth/logout.
 */
export async function logoutAdmin() {
  try {
    await api.post('/api/v1/auth/logout');
  } catch {
    // Sesi di memori tetap dibersihkan meski backend tidak merespons.
  }
}
