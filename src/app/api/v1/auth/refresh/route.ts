import { route } from '@/lib/api/route';
import { time, toUser } from '@/lib/api/serialize';
import { createMobileToken } from '@/lib/auth';

/** Swaps a token that is still valid for a new 30-day one. */
export const POST = route(async ({ user }) => {
  const { token, expiresAt } = await createMobileToken(user.id);
  return { token, expiresAt: time(expiresAt), user: toUser(user) };
});
