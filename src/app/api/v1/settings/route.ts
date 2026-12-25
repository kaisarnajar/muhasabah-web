import { z } from 'zod';
import {
  updateAsrTiming, updateCalculationMethod, updateHijriOffset, updateUserLocation,
} from '@/features/timetable/actions';
import prisma from '@/lib/prisma';
import { route } from '@/lib/api/route';
import { toUser } from '@/lib/api/serialize';
import { optionalText } from '@/lib/api/validation';

/** The methods offered on the web's timetable page. */
const CALCULATION_METHODS = [1, 2, 3, 4, 5, 7, 12, 13, 14];

const schema = z.object({
  location: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    locationName: optionalText(200),
  }).optional(),
  calculationMethod: z.int().refine(v => CALCULATION_METHODS.includes(v), 'Unknown calculation method.').optional(),
  asrTiming: z.union([z.literal(0), z.literal(1)], 'Use 0 (earlier) or 1 (later).').optional(),
  hijriOffset: z.int().min(-30).max(30).optional(),
});

export const PATCH = route(async ({ user, body }) => {
  const { location, calculationMethod, asrTiming, hijriOffset } = await body(schema);
  if (location) await updateUserLocation(location.latitude, location.longitude, location.locationName);
  if (calculationMethod !== undefined) await updateCalculationMethod(calculationMethod);
  if (asrTiming !== undefined) await updateAsrTiming(asrTiming);
  if (hijriOffset !== undefined) await updateHijriOffset(hijriOffset);
  return toUser(await prisma.user.findUniqueOrThrow({ where: { id: user.id } }));
});
