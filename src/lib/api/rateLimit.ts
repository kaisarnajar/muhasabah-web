import { ApiError } from './errors';

const WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILURES_PER_EMAIL_AND_IP = 5;
const MAX_FAILURES_PER_IP = 20;
const MAX_KEYS = 10_000;

/**
 * Failed logins, kept in memory. Each serverless instance counts on its own and forgets on restart,
 * so this slows guessing down but isn't a hard limit. A strict one would need a shared store.
 */
const failures = new Map<string, { count: number; resetAt: number }>();

function keys(ip: string, email: string): Array<[string, number]> {
  return [
    [`${ip}|${email.toLowerCase()}`, MAX_FAILURES_PER_EMAIL_AND_IP],
    [ip, MAX_FAILURES_PER_IP],
  ];
}

export function assertLoginAllowed(ip: string, email: string, now = Date.now()) {
  for (const [key, max] of keys(ip, email)) {
    const entry = failures.get(key);
    if (entry && entry.resetAt > now && entry.count >= max) {
      const seconds = Math.ceil((entry.resetAt - now) / 1000);
      throw new ApiError('rate_limited', `Too many attempts. Try again in ${Math.ceil(seconds / 60)} minutes.`, {
        headers: { 'Retry-After': String(seconds) },
      });
    }
  }
}

export function recordLoginFailure(ip: string, email: string, now = Date.now()) {
  if (failures.size >= MAX_KEYS) {
    for (const [key, entry] of failures) if (entry.resetAt <= now) failures.delete(key);
    if (failures.size >= MAX_KEYS) failures.clear();
  }
  for (const [key] of keys(ip, email)) {
    const entry = failures.get(key);
    if (entry && entry.resetAt > now) entry.count += 1;
    else failures.set(key, { count: 1, resetAt: now + WINDOW_MS });
  }
}

export function clearLoginFailures(ip: string, email: string) {
  failures.delete(keys(ip, email)[0][0]);
}
