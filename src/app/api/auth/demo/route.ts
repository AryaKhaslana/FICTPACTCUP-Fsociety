import { signToken, setSessionCookie } from '@/lib/auth';
import { apiOk, apiError, normalizeRole } from '@/lib/api';
import { ensureDemoEnvironment } from '@/lib/demoAccounts';
import { getDemoStore, isDbUnreachable } from '@/lib/demoStore';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const role = normalizeRole(body?.role);

    if (!role) {
      return apiError('Pilih peran demo yang valid: STUDENT atau UMKM.', 400, 'INVALID_DEMO_ROLE');
    }

    let targetUser = null;
    let source: 'database' | 'demo-sandbox' = 'database';

    try {
      const { demoStudent, demoUmkm } = await ensureDemoEnvironment();
      targetUser = role === 'UMKM' ? demoUmkm : demoStudent;
    } catch (dbErr) {
      if (!isDbUnreachable(dbErr)) throw dbErr;
      const store = getDemoStore();
      targetUser = store.users.find((u) => u.role === role);
      source = 'demo-sandbox';
    }

    if (!targetUser) {
      return apiError('Akun demo tidak tersedia.', 500, 'DEMO_USER_MISSING');
    }

    const token = await signToken({
      id: targetUser.id,
      username: targetUser.username,
      role: targetUser.role,
      email: targetUser.email,
      avatarUrl: targetUser.avatarUrl || null,
      isDemo: true,
    });

    const redirectTo = targetUser.role === 'UMKM' ? '/dashboard-umkm' : '/dashboard-siswa';
    const safeUser = {
      id: targetUser.id,
      username: targetUser.username,
      role: targetUser.role,
      email: targetUser.email,
      avatarUrl: targetUser.avatarUrl,
    };

    const response = apiOk(
      { user: safeUser, redirectTo, source },
      `Masuk akun demo ${targetUser.role === 'UMKM' ? 'Mitra UMKM' : 'Siswa SMK'} berhasil.`,
      200,
      { user: safeUser, redirectTo, source }
    );

    return setSessionCookie(response, token);
  } catch (error) {
    console.error('Demo login error:', error);
    return apiError('Gagal menyiapkan sesi demo.', 500, 'DEMO_LOGIN_FAILED');
  }
}
