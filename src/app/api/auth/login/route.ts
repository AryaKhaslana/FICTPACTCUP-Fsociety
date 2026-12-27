import bcrypt from 'bcryptjs';
import prisma from '@/lib/prisma';
import { signToken, setSessionCookie } from '@/lib/auth';
import { apiOk, apiError, isValidEmail } from '@/lib/api';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return apiError('Format permintaan tidak valid.', 400, 'INVALID_JSON');
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      return apiError('Email dan password wajib diisi.', 400, 'VALIDATION_ERROR');
    }
    if (!isValidEmail(email)) {
      return apiError('Format email tidak valid.', 422, 'INVALID_EMAIL');
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return apiError('Email atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS');
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    if (!isPasswordMatch) {
      return apiError('Email atau password tidak sesuai.', 401, 'INVALID_CREDENTIALS');
    }

    const token = await signToken({
      id: user.id,
      username: user.username,
      role: user.role,
      email: user.email,
      avatarUrl: user.avatarUrl || null,
    });

    const safeUser = {
      id: user.id,
      username: user.username,
      role: user.role,
      email: user.email,
      avatarUrl: user.avatarUrl,
    };

    const response = apiOk(
      { user: safeUser },
      'Masuk berhasil.',
      200,
      { user: safeUser }
    );
    return setSessionCookie(response, token);
  } catch (error) {
    console.error('Login error:', error);
    return apiError('Terjadi gangguan pada server saat masuk.', 500, 'INTERNAL_ERROR');
  }
}
