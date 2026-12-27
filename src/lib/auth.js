import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

export const COOKIE_NAME = 'fictpact_token';
export const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days
export const JWT_SECRET_STRING =
  process.env.JWT_SECRET || 'xpact-local-dev-secret-change-in-production';

const secretKey = new TextEncoder().encode(JWT_SECRET_STRING);

export function getJwtSecretKey() {
  return secretKey;
}

export async function signToken(payload, expiresIn = '7d') {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secretKey);
}

export async function verifyToken(token) {
  if (!token || typeof token !== 'string') return null;
  try {
    const { payload } = await jwtVerify(token, secretKey);
    return payload;
  } catch {
    return null;
  }
}

export function setSessionCookie(response, token) {
  response.cookies.set({
    name: COOKIE_NAME,
    value: token,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  });
  return response;
}

export function clearSessionCookie(response) {
  response.cookies.set({
    name: COOKIE_NAME,
    value: '',
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    expires: new Date(0),
    maxAge: 0,
  });
  return response;
}

export async function getSessionUser(reqOrCookies) {
  try {
    let token = null;

    if (reqOrCookies && typeof reqOrCookies.headers?.get === 'function') {
      const cookieHeader = reqOrCookies.cookies?.get?.(COOKIE_NAME)?.value;
      if (cookieHeader) {
        token = cookieHeader;
      } else {
        const authHeader = reqOrCookies.headers.get('authorization');
        if (authHeader && authHeader.startsWith('Bearer ')) {
          const extracted = authHeader.slice(7).trim();
          if (extracted && extracted !== 'null' && extracted !== 'undefined') {
            token = extracted;
          }
        }
      }
    } else if (reqOrCookies && typeof reqOrCookies.get === 'function') {
      token = reqOrCookies.get(COOKIE_NAME)?.value;
    } else {
      const cookieStore = await cookies();
      token = cookieStore.get(COOKIE_NAME)?.value;
    }

    if (!token) return null;
    return await verifyToken(token);
  } catch {
    return null;
  }
}
