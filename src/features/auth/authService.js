import api from '../../services/api';

const INVALID_CREDENTIALS_MESSAGE = 'Username atau kata sandi salah. Coba lagi.';

/**
 * Mengirim kredensial login ke POST /api/v1/auth/login dengan body { identifier, password }.
 * @param {{ identifier?: string, email?: string, password: string }} credentials
 * @returns {Promise<{ user: object, token: string }>}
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
    };
  } catch (error) {
    if (error?.response) {
      const status = error.response.status;
      if (status === 400 || status === 401 || status === 403) {
        throw new Error(INVALID_CREDENTIALS_MESSAGE);
      }
      throw new Error(error.friendlyMessage || INVALID_CREDENTIALS_MESSAGE);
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
