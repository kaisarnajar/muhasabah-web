import { z } from 'zod';
import { parse } from './route';

const INT_MAX = 2147483647;

/** A real calendar date: 2026-02-30 is rejected. */
export function isDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export const dateString = z.string('Use a date like 2026-01-31.').refine(isDate, 'Use a date like 2026-01-31.');
export const timeString = z.string('Use a time like 05:30.').regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Use a time like 05:30.');
export const timestamp = z.iso.datetime({ offset: true, error: 'Use an ISO 8601 time.' }).transform(v => new Date(v));

/** Fits Decimal(10, 2). A string, so no digit is ever lost to floating point. */
export const money = z.string('Send the amount as text, like "250.00".')
  .regex(/^\d{1,8}(\.\d{1,2})?$/, 'Enter an amount with at most 2 decimals.')
  .refine(v => Number(v) > 0, 'The amount must be more than 0.');

/** Fits Decimal(5, 2). */
export const distance = z.string('Send the distance as text, like "5.25".')
  .regex(/^\d{1,3}(\.\d{1,2})?$/, 'Enter a distance below 1000 with at most 2 decimals.');

export const requiredText = (max: number) =>
  z.string('This is required.').trim().min(1, 'This is required.').max(max, `Use at most ${max} characters.`);

/** Missing, null and blank all mean "not set". */
export const optionalText = (max: number) =>
  z.string().trim().max(max, `Use at most ${max} characters.`).nullish().transform(v => v || null);

export const recordId = z.int('Not a valid id.').min(1).max(INT_MAX);
export const optionalId = recordId.nullish().transform(v => v ?? null);
export const count = z.int('Enter a whole number.').min(0, 'Enter 0 or more.').max(INT_MAX);
export const optionalCount = count.nullish().transform(v => v ?? null);

export const LONG_TEXT = 50_000;
export const TITLE = 500;

// --- Query strings ---

export function dateParam(query: URLSearchParams, name: string): string | undefined {
  return parse(z.object({ [name]: dateString.optional() }), { [name]: query.get(name) ?? undefined })[name];
}

export function pathDate(value: string): string {
  return parse(z.object({ date: dateString }), { date: value }).date;
}

export function enumParam<T extends string>(query: URLSearchParams, name: string, values: readonly T[]): T | undefined {
  return parse(z.object({ [name]: z.enum(values).optional() }), { [name]: query.get(name) ?? undefined })[name] as T | undefined;
}

const DEFAULT_PAGE_SIZE = 50;
const MAX_PAGE_SIZE = 200;

export function pageParams(query: URLSearchParams) {
  const { page, pageSize } = parse(z.object({
    page: z.coerce.number().int().min(1).max(100_000).default(1),
    pageSize: z.coerce.number().int().min(1).max(MAX_PAGE_SIZE).default(DEFAULT_PAGE_SIZE),
  }), { page: query.get('page') ?? undefined, pageSize: query.get('pageSize') ?? undefined });
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}

export type Page = ReturnType<typeof pageParams>;

export const paginated = <T>(items: T[], total: number, { page, pageSize }: Page) => ({ items, page, pageSize, total });

/** The web's server actions take FormData. Null and undefined values are left out. */
export function toFormData(values: Record<string, string | number | boolean | null | undefined>): FormData {
  const form = new FormData();
  for (const [key, value] of Object.entries(values)) {
    if (value !== null && value !== undefined) form.set(key, String(value));
  }
  return form;
}
