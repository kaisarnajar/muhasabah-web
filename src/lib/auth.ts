import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { cookies, headers } from 'next/headers';
import bcrypt from 'bcryptjs';

const DEV_JWT_SECRET = 'fallback-secret-key-for-dev-only-change-in-prod';

/** Tokens for the mobile app carry this audience, so they can't be used as web cookies and vice versa. */
const MOBILE_AUDIENCE = 'muhasabah-mobile';
export const MOBILE_TOKEN_DAYS = 30;

/**
 * Read on use rather than at import, so a build without secrets still works.
 * Production has no fallback: without JWT_SECRET nobody can sign in and no session is accepted.
 */
function getKey(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret && process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET is not configured.');
  }
  return new TextEncoder().encode(secret || DEV_JWT_SECRET);
}

export interface SessionPayload {
  userId: number;
  email: string;
  name: string;
}

export interface Session {
  userId: number;
  source: 'cookie' | 'mobile';
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}


export async function encrypt(payload: SessionPayload) {
  return await new SignJWT(payload as unknown as JWTPayload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(getKey());
}

export async function decrypt(input: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(input, getKey(), {
      algorithms: ['HS256'],
    });
    if (payload.aud !== undefined) return null;
    return payload as unknown as SessionPayload;
  } catch {
    return null;
  }
}

/** A 30-day token for the mobile app. It holds only the user id: everything else is read from the database. */
export async function createMobileToken(userId: number): Promise<{ token: string; expiresAt: Date }> {
  const expiresAt = new Date(Date.now() + MOBILE_TOKEN_DAYS * 24 * 60 * 60 * 1000);
  const token = await new SignJWT({ userId })
    .setProtectedHeader({ alg: 'HS256' })
    .setAudience(MOBILE_AUDIENCE)
    .setIssuedAt()
    .setExpirationTime(expiresAt)
    .sign(getKey());
  return { token, expiresAt };
}

export async function verifyMobileToken(token: string): Promise<number | null> {
  try {
    const { payload } = await jwtVerify(token, getKey(), {
      algorithms: ['HS256'],
      audience: MOBILE_AUDIENCE,
    });
    return typeof payload.userId === 'number' ? payload.userId : null;
  } catch {
    return null;
  }
}

/** The token of an `Authorization: Bearer` header, or null when the request has none. */
export function readBearerToken(authorization: string | null): string | null {
  const match = authorization?.match(/^Bearer\s+(\S+)$/i);
  return match ? match[1] : null;
}

export async function createSession(payload: SessionPayload) {
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
  const session = await encrypt(payload);

  const cookieStore = await cookies();
  cookieStore.set('session', session, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

export async function destroySession() {
  const cookieStore = await cookies();
  cookieStore.set('session', '', {
    expires: new Date(0),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
}

/** The mobile app's bearer token when the request carries one, otherwise the web session cookie. */
export async function getSession(): Promise<Session | null> {
  const bearer = readBearerToken((await headers()).get('authorization'));
  if (bearer) {
    const userId = await verifyMobileToken(bearer);
    return userId === null ? null : { userId, source: 'mobile' };
  }

  const cookieStore = await cookies();
  const sessionCookie = cookieStore.get('session');
  if (!sessionCookie?.value) return null;
  const payload = await decrypt(sessionCookie.value);
  return payload && { userId: payload.userId, source: 'cookie' };
}
