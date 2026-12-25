import { createHash, timingSafeEqual } from 'node:crypto';
import type { User } from '@prisma/client';
import prisma from '@/lib/prisma';
import { isEmailAuthorized } from './authorization';

/**
 * The shared password. Only development has a default: in production a missing GLOBAL_PASSWORD
 * returns null, and callers must refuse the request.
 */
export function getGlobalPassword(): string | null {
  const password = process.env.GLOBAL_PASSWORD;
  if (password) return password;
  return process.env.NODE_ENV === 'production' ? null : 'password123';
}

function sameSecret(a: string, b: string): boolean {
  const digest = (value: string) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export type LoginResult =
  | { ok: true; user: User }
  | { ok: false; reason: 'not_configured' | 'invalid' | 'not_authorized' };

/** The login rules, used by both the web form and the mobile API. */
export async function checkLogin(email: string, password: string): Promise<LoginResult> {
  const globalPassword = getGlobalPassword();
  if (!globalPassword) return { ok: false, reason: 'not_configured' };
  if (!sameSecret(password, globalPassword)) return { ok: false, reason: 'invalid' };
  if (!isEmailAuthorized(email)) return { ok: false, reason: 'not_authorized' };

  const user = await prisma.user.findUnique({ where: { email } });
  return user ? { ok: true, user } : { ok: false, reason: 'invalid' };
}
