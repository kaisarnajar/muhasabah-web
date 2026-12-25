import type { NextRequest } from 'next/server';
import { Prisma, type User } from '@prisma/client';
import { z } from 'zod';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { readBearerToken } from '@/lib/auth';
import { ApiError } from './errors';

type Params = Record<string, string>;
type NextContext = { params: Promise<Params> };

export interface PublicContext {
  request: NextRequest;
  query: URLSearchParams;
  params: Params;
  /** Reads and validates the JSON body. */
  body: <T>(schema: z.ZodType<T>) => Promise<T>;
}

export interface ApiContext extends PublicContext {
  user: User;
  /** A positive integer path parameter. */
  id: (name?: string) => number;
}

/** What a handler returns: plain data (200), or `created(data)` (201), or nothing (204). */
const CREATED = Symbol('created');
export const created = <T>(data: T) => ({ [CREATED]: true as const, data });

const HEADERS = { 'Cache-Control': 'no-store' };

function toResponse(result: unknown): Response {
  if (result === undefined) return new Response(null, { status: 204, headers: HEADERS });
  if (typeof result === 'object' && result !== null && CREATED in result) {
    return Response.json((result as unknown as { data: unknown }).data, { status: 201, headers: HEADERS });
  }
  return Response.json(result, { headers: HEADERS });
}

function toApiError(error: unknown): ApiError | null {
  if (error instanceof ApiError) return error;
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') return new ApiError('conflict', 'An item with this name already exists.');
    if (error.code === 'P2025') return new ApiError('not_found', 'Not found.');
  }
  return null;
}

function errorResponse(request: NextRequest, error: unknown): Response {
  let apiError = toApiError(error);
  if (!apiError) {
    // Only the kind of error: Prisma messages quote the query, which holds personal content.
    const kind = error instanceof Error ? error.name : typeof error;
    const code = error instanceof Prisma.PrismaClientKnownRequestError ? ` ${error.code}` : '';
    console.error(`[api] ${request.method} ${request.nextUrl.pathname} failed: ${kind}${code}`);
    apiError = new ApiError('internal_error', 'Something went wrong. Please try again.');
  }
  const { code, message, status, options } = apiError;
  return Response.json(
    { error: { code, message, ...(options.fields ? { fields: options.fields } : {}) } },
    { status, headers: { ...HEADERS, ...options.headers } },
  );
}

export function parse<T>(schema: z.ZodType<T>, value: unknown): T {
  const result = schema.safeParse(value);
  if (result.success) return result.data;
  const fields: Record<string, string> = {};
  for (const issue of result.error.issues) fields[issue.path.join('.') || 'body'] ??= issue.message;
  throw new ApiError('validation_failed', 'Please check the highlighted fields.', { fields });
}

function publicContext(request: NextRequest, params: Params): PublicContext {
  return {
    request,
    params,
    query: request.nextUrl.searchParams,
    body: async schema => {
      let json: unknown;
      try {
        json = await request.json();
      } catch {
        throw new ApiError('bad_request', 'The request body must be valid JSON.');
      }
      return parse(schema, json);
    },
  };
}

/** A route anyone may call. Only login uses it. */
export function publicRoute(handler: (ctx: PublicContext) => Promise<unknown>) {
  return async (request: NextRequest, { params }: NextContext) => {
    try {
      return toResponse(await handler(publicContext(request, await params)));
    } catch (error) {
      return errorResponse(request, error);
    }
  };
}

/**
 * A route for a signed-in user. src/proxy.ts skips /api, so this is the only guard.
 * It needs a bearer token: cookies are ignored, which also rules out cross-site request forgery.
 */
export function route(handler: (ctx: ApiContext) => Promise<unknown>) {
  return publicRoute(async ctx => {
    const token = readBearerToken(ctx.request.headers.get('authorization'));
    const user = token && await getAuthenticatedUser();
    if (!user) throw new ApiError('unauthorized', 'Please sign in again.');
    return handler({
      ...ctx,
      user,
      id: (name = 'id') => {
        const id = Number(ctx.params[name]);
        if (!Number.isInteger(id) || id < 1 || id > 2147483647) throw new ApiError('not_found', 'Not found.');
        return id;
      },
    });
  });
}
