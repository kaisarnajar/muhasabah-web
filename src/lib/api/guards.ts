import { ApiError, notFound } from './errors';
import { getTodayDateString } from '@/lib/dateUtils';

/** Turns a lookup scoped to the user into a 404. Someone else's record looks the same as a missing one. */
export async function found<T>(record: Promise<T | null>, what: string): Promise<T> {
  const value = await record;
  if (value === null) throw notFound(what);
  return value;
}

export function assertNotFuture(date: string) {
  if (date > getTodayDateString()) {
    throw new ApiError('validation_failed', 'You can only record today or past days.', {
      fields: { date: 'Choose today or a past day.' },
    });
  }
}
