import type { User } from '@prisma/client';
import { getAuthenticatedUser } from './actions';

/** The signed-in user. Every server action that reads or writes data starts with this. */
export async function requireUser(): Promise<User> {
  const user = await getAuthenticatedUser();
  if (!user) throw new Error('Unauthorized');
  return user;
}
