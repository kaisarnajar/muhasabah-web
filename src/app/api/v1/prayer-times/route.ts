import { z } from 'zod';
import { fetchPrayerDays } from '@/features/timetable/queries';
import { parse, route } from '@/lib/api/route';
import { dateParam } from '@/lib/api/validation';
import { addDays, getTodayDateString } from '@/lib/dateUtils';

/** `days` is empty when no location is set, or when the prayer time service can't be reached. */
export const GET = route(async ({ user, query }) => {
  const from = dateParam(query, 'from') ?? getTodayDateString();
  const { days } = parse(z.object({ days: z.coerce.number().int().min(1).max(31).default(1) }), {
    days: query.get('days') ?? undefined,
  });
  return {
    hasLocation: Boolean(user.latitude && user.longitude),
    days: await fetchPrayerDays(user, from, addDays(from, days - 1)) ?? [],
  };
});
