import { SignJWT } from 'jose';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { createMobileToken, decrypt, encrypt, verifyMobileToken } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { allRoutes, call, newUser, type Client } from './api';
import { inRequest } from './request';

const PASSWORD = 'test-password';
let client: Client;
let ip = 0;
/** Each login test uses its own address, so they don't share a rate limit. */
const login = (email: string, password: string, from = `10.0.0.${++ip}`) =>
  call('POST', '/auth/login', { body: { email, password }, headers: { 'x-forwarded-for': from } });

const key = () => new TextEncoder().encode(process.env.JWT_SECRET);

beforeAll(async () => {
  client = await newUser('auth');
  await newUser('auth-other');
});
afterEach(() => vi.unstubAllEnvs());

describe('every route', async () => {
  const routes = await allRoutes();

  it('is covered by this test', () => expect(routes.length).toBeGreaterThan(80));

  it.each(routes.filter(([path]) => path !== '/auth/login'))('%s %s needs a valid token', async (path, method) => {
    const url = path.replace(/\[(date|weekStart)\]/g, '2026-01-05').replace(/\[\w+\]/g, '1');
    const body = method === 'GET' || method === 'DELETE' ? undefined : {};
    const cookie = `session=${await encrypt({ userId: client.user.id, email: client.user.email, name: 'x' })}`;
    const attempts = [
      await call(method, url, { body }),
      await call(method, url, { body, token: 'not-a-token' }),
      await call(method, url, { body, headers: { cookie } }),
    ];
    for (const res of attempts) {
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('unauthorized');
      expect(res.headers.get('cache-control')).toBe('no-store');
    }
  });
});

describe('login', () => {
  it('returns a 30-day token that works', async () => {
    const res = await login(client.user.email, PASSWORD);
    expect(res.status).toBe(200);
    const days = (Date.parse(res.body.expiresAt) - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(29.9);
    expect(days).toBeLessThanOrEqual(30);
    const me = await call('GET', '/me', { token: res.body.token });
    expect(me.body.email).toBe(client.user.email);
    expect(JSON.stringify(me.body)).not.toContain('passwordHash');
  });

  it('refuses a wrong password, an unknown email and an email off the list', async () => {
    expect((await login(client.user.email, 'nope')).body.error.code).toBe('invalid_credentials');
    expect((await login('fresh-unknown@test.local', PASSWORD)).status).toBe(403);
    await prisma.user.deleteMany({ where: { email: 'fresh@test.local' } });
    expect((await login('fresh@test.local', PASSWORD)).status).toBe(401);
  });

  it('names the missing fields', async () => {
    const res = await call('POST', '/auth/login', { body: { email: '' } });
    expect(res.status).toBe(422);
    expect(Object.keys(res.body.error.fields).sort()).toEqual(['email', 'password']);
  });

  it('slows down guessing, per address', async () => {
    for (let i = 0; i < 5; i++) expect((await login(client.user.email, 'nope', '10.9.9.9')).status).toBe(401);
    const blocked = await login(client.user.email, PASSWORD, '10.9.9.9');
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
    expect((await login(client.user.email, PASSWORD, '10.9.9.8')).status).toBe(200);
  });

  it('fails closed in production when a secret is missing', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('GLOBAL_PASSWORD', '');
    expect((await login(client.user.email, 'password123')).status).toBe(503);
    vi.stubEnv('GLOBAL_PASSWORD', PASSWORD);
    vi.stubEnv('JWT_SECRET', '');
    expect((await login(client.user.email, PASSWORD)).status).toBe(500);
    expect((await client.get('/me')).status).toBe(401);
  });
});

describe('tokens', () => {
  it('can be renewed while valid', async () => {
    const res = await client.post('/auth/refresh');
    expect(res.status).toBe(200);
    expect((await call('GET', '/me', { token: res.body.token })).status).toBe(200);
  });

  it('are refused once expired', async () => {
    const token = await new SignJWT({ userId: client.user.id }).setProtectedHeader({ alg: 'HS256' })
      .setAudience('muhasabah-mobile').setExpirationTime(Math.floor(Date.now() / 1000) - 1).sign(key());
    expect((await call('POST', '/auth/refresh', { token })).status).toBe(401);
  });

  it('are not interchangeable with web cookies', async () => {
    const mobile = (await createMobileToken(client.user.id)).token;
    const web = await encrypt({ userId: client.user.id, email: client.user.email, name: 'x' });
    expect(await decrypt(mobile)).toBeNull();
    expect(await verifyMobileToken(web)).toBeNull();
    expect((await decrypt(web))?.userId).toBe(client.user.id);
  });

  it('stop working when the email leaves the list or the user is deleted', async () => {
    vi.stubEnv('AUTHORIZED_EMAILS', 'someone@test.local');
    expect((await client.get('/me')).status).toBe(401);
    vi.unstubAllEnvs();
    const gone = await newUser('fresh');
    await prisma.user.delete({ where: { id: gone.user.id } });
    expect((await gone.get('/me')).status).toBe(401);
  });

  it('leaves the web cookie session working', async () => {
    const session = await encrypt({ userId: client.user.id, email: client.user.email, name: 'x' });
    const user = await inRequest(new Headers({ cookie: `session=${session}` }), () => getAuthenticatedUser());
    expect(user?.id).toBe(client.user.id);
    expect(await inRequest(new Headers(), () => getAuthenticatedUser())).toBeNull();
  });
});

describe('profile', () => {
  it('updates the name', async () => {
    const res = await client.put('/me', { name: '  New Name ', email: client.user.email });
    expect(res.body.name).toBe('New Name');
  });

  it('refuses an email that is taken or not authorized', async () => {
    expect((await client.put('/me', { name: 'A', email: 'auth-other@test.local' })).status).toBe(409);
    expect((await client.put('/me', { name: 'A', email: 'outside@test.local' })).body.error.fields.email).toBeTruthy();
    expect((await client.get('/me')).body.email).toBe(client.user.email);
  });
});
