import { clearSessionCookie } from '@/lib/auth';
import { apiOk, apiError } from '@/lib/api';

export async function POST() {
  try {
    const response = apiOk(null, 'Berhasil keluar dari sesi.');
    return clearSessionCookie(response);
  } catch (error) {
    console.error('Logout error:', error);
    return apiError('Gagal mengakhiri sesi.', 500, 'LOGOUT_FAILED');
  }
}
