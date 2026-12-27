import { NextRequest } from 'next/server';
import { apiOk, apiError, requireAuth } from '@/lib/api';
import { getUserSafe } from '@/lib/dataService';

export async function GET(request: NextRequest) {
  try {
    const { session, error } = await requireAuth(request);
    if (error) return error;

    const user = await getUserSafe(session.id);

    if (!user) {
      return apiError('Akun tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }

    return apiOk({ user }, 'Sesi aktif.', 200, { user });
  } catch (error) {
    console.error('Auth me error:', error);
    return apiError('Sesi tidak valid atau telah berakhir.', 401, 'UNAUTHORIZED');
  }
}
