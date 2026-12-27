import bcrypt from 'bcryptjs';
import { revalidateTag } from 'next/cache';
import prisma from '@/lib/prisma';
import { signToken, setSessionCookie } from '@/lib/auth';
import { apiOk, apiError, isValidEmail, normalizeRole } from '@/lib/api';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError('Format permintaan tidak valid.', 400, 'INVALID_JSON');
    }

    const { email, password, role, nama, namaBisnis, kategoriBisnis, lokasi } = body;
    const finalRole = normalizeRole(role);

    if (!finalRole) {
      return apiError('Peran tidak valid. Pilih Siswa atau UMKM.', 422, 'INVALID_ROLE');
    }

    const finalUsername = String(
      finalRole === 'UMKM' ? namaBisnis || nama || '' : nama || namaBisnis || ''
    ).trim();
    const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    const cleanPassword = typeof password === 'string' ? password : '';

    if (!finalUsername || finalUsername.length < 2) {
      return apiError('Nama wajib diisi minimal 2 karakter.', 422, 'INVALID_NAME');
    }
    if (!isValidEmail(cleanEmail)) {
      return apiError('Format email tidak valid.', 422, 'INVALID_EMAIL');
    }
    if (cleanPassword.length < 6) {
      return apiError('Password minimal 6 karakter.', 422, 'WEAK_PASSWORD');
    }

    const existingUser = await prisma.user.findUnique({ where: { email: cleanEmail } });
    if (existingUser) {
      return apiError('Email ini sudah terdaftar. Silakan masuk.', 409, 'EMAIL_EXISTS');
    }

    const hashedPassword = await bcrypt.hash(cleanPassword, 10);

    const newUser = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          username: finalUsername,
          email: cleanEmail,
          password: hashedPassword,
          role: finalRole,
          bio:
            finalRole === 'UMKM'
              ? 'Mitra UMKM lokal di XPACT.'
              : 'Siswa SMK yang aktif mengerjakan misi UMKM.',
          avatarUrl:
            finalRole === 'UMKM' ? '/kopium-profil1.png' : '/dita-profil.png',
          ...(finalRole === 'UMKM'
            ? {
                kategoriBisnis: String(kategoriBisnis || 'F&B').trim(),
                lokasi: String(lokasi || 'Indonesia').trim(),
              }
            : {}),
        },
      });

      if (finalRole === 'STUDENT') {
        const skills = await tx.skill.findMany({ select: { id: true } });
        if (skills.length > 0) {
          await tx.studentProgress.createMany({
            data: skills.map((s) => ({
              userId: created.id,
              skillId: s.id,
              currentXp: 0,
              level: 1,
            })),
          });
        }
      }

      return created;
    });

    if (finalRole === 'STUDENT') {
      revalidateTag('leaderboard', { expire: 0 });
    }

    const token = await signToken({
      id: newUser.id,
      username: newUser.username,
      role: newUser.role,
      email: newUser.email,
      avatarUrl: newUser.avatarUrl || null,
    });

    const safeUser = {
      id: newUser.id,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role,
      avatarUrl: newUser.avatarUrl,
    };

    const response = apiOk(
      { user: safeUser },
      'Pendaftaran berhasil. Akun Anda langsung masuk.',
      201,
      { user: safeUser }
    );
    return setSessionCookie(response, token);
  } catch (error) {
    console.error('Registration error:', error);
    return apiError('Terjadi gangguan pada server saat pendaftaran.', 500, 'INTERNAL_ERROR');
  }
}
