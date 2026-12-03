import api from '../../services/api';
import {
  DUMMY_ADMIN_USER,
  DUMMY_AUTH_TOKEN,
  DUMMY_VALID_IDENTIFIERS,
  DUMMY_VALID_PASSWORDS,
} from '../../mocks/authMock';

const USE_MOCK_AUTH = import.meta.env.VITE_USE_MOCK_API !== 'false';
const INVALID_CREDENTIALS_MESSAGE = 'Email atau kata sandi salah. Coba lagi.';

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Mengirim kredensial login ke POST /api/v1/auth/login dengan body { identifier, password }.
 * @param {{ identifier?: string, email?: string, password: string }} credentials
 * @returns {Promise<{ user: object, token: string, isMock: boolean }>}
 */
export async function loginAdmin({ identifier, email, password }) {
  const loginIdentifier = (identifier ?? email ?? '').trim();

  try {
    const response = await api.post('/api/v1/auth/login', {
      identifier: loginIdentifier,
      password,
    });
    const data = response.data?.data ?? response.data ?? {};
    const admin = data.admin ?? data.user ?? {
      username: loginIdentifier,
      email: loginIdentifier,
      role: 'admin',
    };
    return {
      user: {
        ...admin,
        name: admin.name ?? admin.username ?? 'Admin Jempol Bakery',
      },
      token: data.token ?? data.accessToken ?? null,
      isMock: false,
    };
  } catch (error) {
    if (error?.response) {
      const status = error.response.status;
      if (status === 400 || status === 401 || status === 403) {
        throw new Error(INVALID_CREDENTIALS_MESSAGE);
      }
      throw new Error(error.friendlyMessage || INVALID_CREDENTIALS_MESSAGE);
    }

    if (USE_MOCK_AUTH) {
      await delay(500);
      const normalized = loginIdentifier.toLowerCase();
      if (
        DUMMY_VALID_IDENTIFIERS.includes(normalized) &&
        DUMMY_VALID_PASSWORDS.includes(password)
      ) {
        return {
          user: { ...DUMMY_ADMIN_USER, email: normalized },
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
 * Memeriksa sesi admin aktif via GET /api/v1/auth/me.
 */
export async function getCurrentAdmin() {
  const response = await api.get('/api/v1/auth/me');
  const data = response.data?.data ?? response.data ?? {};
  return data.admin ?? data.user ?? null;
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
