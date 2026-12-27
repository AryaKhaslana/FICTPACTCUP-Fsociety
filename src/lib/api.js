import { NextResponse } from 'next/server';
import { getSessionUser } from './auth';

export function apiOk(data, message = 'Berhasil', status = 200, extra = {}) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      ...extra,
    },
    { status }
  );
}

export function apiError(message, status = 400, code = 'BAD_REQUEST', details = null) {
  return NextResponse.json(
    {
      success: false,
      message,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}

export async function requireAuth(request, allowedRoles = null) {
  const session = await getSessionUser(request);
  if (!session || !session.id) {
    return {
      session: null,
      error: apiError('Sesi tidak ditemukan. Silakan masuk terlebih dahulu.', 401, 'UNAUTHORIZED'),
    };
  }

  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const role = String(session.role || '').toUpperCase();
    if (!allowedRoles.includes(role)) {
      return {
        session: null,
        error: apiError('Akun Anda tidak memiliki izin untuk aksi ini.', 403, 'FORBIDDEN'),
      };
    }
  }

  return { session, error: null };
}

export function isValidEmail(email) {
  if (typeof email !== 'string') return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isSafeHttpUrl(rawUrl) {
  if (typeof rawUrl !== 'string') return false;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function normalizeRole(role) {
  const upper = String(role || '').trim().toUpperCase();
  if (upper === 'UMKM') return 'UMKM';
  if (upper === 'STUDENT' || upper === 'SISWA') return 'STUDENT';
  return null;
}

export function parsePositiveInt(value) {
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) return null;
  return num;
}
