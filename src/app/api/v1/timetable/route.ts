import { z } from 'zod';
import { updateTimeTable } from '@/features/timetable/actions';
import { getOrCreateTimeTable } from '@/features/timetable/queries';
import { route } from '@/lib/api/route';
import { toTimetable } from '@/lib/api/serialize';
import { timeString, toFormData } from '@/lib/api/validation';

const activity = z.string().trim().max(2000, 'Use at most 2000 characters.');

const schema = z.object({
  wakeUpTime: timeString,
  tillSunrise: activity,
  sunriseTillOffice: activity,
  officeDeparture: timeString,
  officeReturn: timeString,
  gymPreference: z.enum(['NONE', 'AFTER_FAJR', 'BEFORE_OFFICE', 'MAGHRIB_TO_ISHA', 'AFTER_ISHA']),
  maghribToIsha: activity,
  ishaTillSleep: activity,
  sleepTime: timeString,
}).partial();

export const GET = route(async ({ user }) => toTimetable(await getOrCreateTimeTable(user.id)));

/** Changes only the fields that are sent. */
export const PATCH = route(async ({ user, body }) => {
  const changes = await body(schema);
  await getOrCreateTimeTable(user.id);
  await updateTimeTable(toFormData(changes));
  return toTimetable(await getOrCreateTimeTable(user.id));
});
