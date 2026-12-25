import { z } from 'zod';
import { checkLogin } from '@/features/auth/credentials';
import { ApiError } from '@/lib/api/errors';
import { assertLoginAllowed, clearLoginFailures, recordLoginFailure } from '@/lib/api/rateLimit';
import { publicRoute } from '@/lib/api/route';
import { time, toUser } from '@/lib/api/serialize';
import { requiredText } from '@/lib/api/validation';
import { createMobileToken } from '@/lib/auth';

const schema = z.object({
  email: requiredText(320),
  password: z.string('This is required.').min(1, 'This is required.').max(1000),
});

export const POST = publicRoute(async ({ request, body }) => {
  const { email, password } = await body(schema);
  // Vercel sets x-forwarded-for itself, so a client can't fake it there.
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  assertLoginAllowed(ip, email);

  const result = await checkLogin(email, password);
  if (!result.ok) {
    if (result.reason === 'not_configured') throw new ApiError('not_configured', 'Login is not available right now.');
    recordLoginFailure(ip, email);
    if (result.reason === 'not_authorized') throw new ApiError('forbidden', 'Access denied. This email is not authorized.');
    throw new ApiError('invalid_credentials', 'Invalid email or password.');
  }

  clearLoginFailures(ip, email);
  const { token, expiresAt } = await createMobileToken(result.user.id);
  return { token, expiresAt: time(expiresAt), user: toUser(result.user) };
});
