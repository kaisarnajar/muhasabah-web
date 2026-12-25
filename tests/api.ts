/// <reference types="vite/client" />
import path from 'node:path';
import { NextRequest } from 'next/server';
import { createMobileToken } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { inRequest } from './request';

type Handler = (request: NextRequest, context: { params: Promise<Record<string, string>> }) => Promise<Response>;

const modules = import.meta.glob<Record<string, Handler>>('../src/app/api/v1/**/route.ts');
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];

/** Every route in the API as [pattern, method], for example ['/notes/[id]', 'PUT']. */
export async function allRoutes(): Promise<Array<[string, string]>> {
  const routes: Array<[string, string]> = [];
  for (const [file, load] of Object.entries(modules)) {
    const pattern = path.dirname(file).split('/api/v1')[1];
    const mod = await load();
    for (const method of METHODS) if (mod[method]) routes.push([pattern, method]);
  }
  return routes;
}

/** Finds the route the way Next does: fixed segments win over [dynamic] ones. */
function match(pathname: string) {
  const parts = pathname.split('/').filter(Boolean);
  const candidates = Object.keys(modules).map(file => {
    const pattern = path.dirname(file).split('/api/v1/')[1].split('/');
    if (pattern.length !== parts.length) return null;
    const params: Record<string, string> = {};
    for (let i = 0; i < parts.length; i++) {
      const name = pattern[i].match(/^\[(.+)\]$/)?.[1];
      if (name) params[name] = parts[i];
      else if (pattern[i] !== parts[i]) return null;
    }
    return { file, params };
  }).filter(c => c !== null);
  candidates.sort((a, b) => Object.keys(a.params).length - Object.keys(b.params).length);
  if (!candidates[0]) throw new Error(`No route for ${pathname}`);
  return candidates[0];
}

export interface Result {
  status: number;
  headers: Headers;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body: any;
}

export async function call(
  method: string,
  url: string,
  { token, body, headers = {} }: { token?: string; body?: unknown; headers?: Record<string, string> } = {},
): Promise<Result> {
  const request = new NextRequest(`http://localhost/api/v1${url}`, {
    method,
    headers: { ...(token ? { authorization: `Bearer ${token}` } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  const { file, params } = match(request.nextUrl.pathname.replace('/api/v1', ''));
  const handler = (await modules[file]())[method];
  const response = await inRequest(request.headers, () => handler(request, { params: Promise.resolve(params) }));
  const text = await response.text();
  return { status: response.status, headers: response.headers, body: text ? JSON.parse(text) : null };
}

/** A new, empty account and a client signed in to it. */
export async function newUser(name: string) {
  const email = `${name}@test.local`;
  await prisma.user.deleteMany({ where: { email } });
  const user = await prisma.user.create({ data: { name, email, passwordHash: 'unused' } });
  const { token } = await createMobileToken(user.id);
  const as = (method: string) => (url: string, body?: unknown) => call(method, url, { token, body });
  return {
    user, token,
    get: as('GET'), post: as('POST'), put: as('PUT'), patch: as('PATCH'), del: as('DELETE'),
  };
}

export type Client = Awaited<ReturnType<typeof newUser>>;
