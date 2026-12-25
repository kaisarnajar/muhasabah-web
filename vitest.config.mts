import path from 'node:path';
import { defineConfig } from 'vitest/config';

const databaseUrl = process.env.TEST_DATABASE_URL ?? 'postgresql://muhasabah:local@127.0.0.1:5433/muhasabah_test';

// The tests write, so they only ever run against a local database made for them.
const { hostname, pathname } = new URL(databaseUrl);
if (!['localhost', '127.0.0.1'].includes(hostname) || !pathname.endsWith('_test')) {
  throw new Error('TEST_DATABASE_URL must be a local database whose name ends in "_test".');
}

export default defineConfig({
  resolve: { alias: { '@': path.resolve(import.meta.dirname, 'src') } },
  test: {
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    env: {
      DATABASE_URL: databaseUrl,
      JWT_SECRET: 'test-secret-that-is-only-used-by-the-tests',
      GLOBAL_PASSWORD: 'test-password',
      ALLOW_PUBLIC_REGISTRATION: 'false',
      AUTHORIZED_EMAILS: ['auth', 'auth-other', 'owner', 'intruder', 'crud', 'dash', 'fresh'].map(n => `${n}@test.local`).join(','),
      // The server on Vercel runs in UTC; the day logic must not depend on that.
      TZ: 'UTC',
    },
  },
});
