import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { apiOk, apiError, requireAuth, isSafeHttpUrl } from '@/lib/api';
import { getDemoStore, isDbUnreachable } from '@/lib/demoStore';
import { getUserSafe } from '@/lib/dataService';

export async function GET(req: Request) {
  try {
    const { session, error } = await requireAuth(req);
    if (error) return error;

    const user = await getUserSafe(session.id);

    if (!user) {
      return apiError('Akun tidak ditemukan.', 404, 'USER_NOT_FOUND');
    }

    return apiOk({ user }, 'Profil dimuat.', 200, { user });
  } catch (error) {
    console.error('Error in user GET:', error);
    return apiError('Gagal memuat profil akun.', 500, 'USER_FETCH_ERROR');
  }
}

export async function PUT(req: Request) {
  try {
    const { session, error } = await requireAuth(req);
    if (error) return error;

    const currentUserId = Number(session.id);
    const body = await req.json().catch(() => null);
    if (!body) {
      return apiError('Format permintaan tidak valid.', 400, 'INVALID_JSON');
    }

    const { username, bio, avatarUrl, coverUrl, lokasi, kategoriBisnis, currentPassword, newPassword } = body;
    const updateData: Record<string, unknown> = {};

    if (typeof username === 'string' && username.trim().length >= 2) {
      updateData.username = username.trim().slice(0, 80);
    }
    if (typeof bio === 'string') {
      updateData.bio = bio.trim().slice(0, 500);
    }
    if (typeof lokasi === 'string') {
      updateData.lokasi = lokasi.trim().slice(0, 120);
    }
    if (typeof kategoriBisnis === 'string') {
      updateData.kategoriBisnis = kategoriBisnis.trim().slice(0, 80);
    }
    if (typeof avatarUrl === 'string' && avatarUrl.trim()) {
      const cleaned = avatarUrl.trim();
      if (cleaned.startsWith('/') || isSafeHttpUrl(cleaned)) {
        updateData.avatarUrl = cleaned;
      } else {
        return apiError('URL foto profil tidak valid.', 422, 'INVALID_AVATAR_URL');
      }
    }
    if (typeof coverUrl === 'string' && coverUrl.trim()) {
      const cleaned = coverUrl.trim();
      if (cleaned.startsWith('/') || isSafeHttpUrl(cleaned)) {
        updateData.coverUrl = cleaned;
      } else {
        return apiError('URL gambar sampul tidak valid.', 422, 'INVALID_COVER_URL');
      }
    }

    if (typeof newPassword === 'string' && newPassword.trim()) {
      if (newPassword.trim().length < 6) {
        return apiError('Password baru minimal 6 karakter.', 422, 'WEAK_PASSWORD');
      }
      const existing = await prisma.user.findUnique({
        where: { id: currentUserId },
        select: { password: true },
      });
      if (!existing) {
        return apiError('Akun tidak ditemukan.', 404, 'USER_NOT_FOUND');
      }
      if (!currentPassword || typeof currentPassword !== 'string') {
        return apiError('Masukkan password saat ini untuk mengganti password.', 422, 'CURRENT_PASSWORD_REQUIRED');
      }
      const validCurrent = await bcrypt.compare(currentPassword, existing.password);
      if (!validCurrent) {
        return apiError('Password saat ini tidak sesuai.', 403, 'INVALID_CURRENT_PASSWORD');
      }
      updateData.password = await bcrypt.hash(newPassword.trim(), 10);
    }

    const updatedUser = await prisma.user.update({
      where: { id: currentUserId },
      data: updateData,
      select: {
        id: true,
        username: true,
        email: true,
        bio: true,
        avatarUrl: true,
        coverUrl: true,
        role: true,
        lokasi: true,
        kategoriBisnis: true,
      },
    });

    return apiOk({ user: updatedUser }, 'Profil berhasil diperbarui.', 200, { user: updatedUser });
  } catch (error) {
    if (isDbUnreachable(error)) {
      const { session } = await requireAuth(req);
      const user = getDemoStore().users.find((u) => u.id === Number(session.id));
      if (!user) return apiError('Akun tidak ditemukan.', 404, 'USER_NOT_FOUND');
      return apiOk({ user }, 'Profil diperbarui (mode demo).', 200, { user });
    }
    console.error('Error in user PUT:', error);
    return apiError('Gagal menyimpan perubahan profil.', 500, 'USER_UPDATE_ERROR');
  }
}
