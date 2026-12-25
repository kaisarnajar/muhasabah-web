import { z } from 'zod';
import { isEmailAuthorized } from '@/features/auth/authorization';
import { saveProfile } from '@/features/auth/profile';
import { ApiError } from '@/lib/api/errors';
import { route } from '@/lib/api/route';
import { toUser } from '@/lib/api/serialize';
import { requiredText } from '@/lib/api/validation';

export const GET = route(async ({ user }) => toUser(user));

const schema = z.object({
  name: requiredText(200),
  email: z.string('This is required.').trim().pipe(z.email('Enter a valid email address.')),
});

export const PUT = route(async ({ user, body }) => {
  const { name, email } = await body(schema);
  // Moving to an email outside the allow-list would lock the user out of their own account.
  if (email !== user.email && !isEmailAuthorized(email)) {
    throw new ApiError('validation_failed', 'This email is not authorized.', {
      fields: { email: 'This email is not on the allowed list.' },
    });
  }
  const updated = await saveProfile(user, name, email);
  if (!updated) {
    throw new ApiError('conflict', 'Email address is already in use.', { fields: { email: 'Already in use.' } });
  }
  return toUser(updated);
});
