import { z } from 'zod';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { count, dateString, distance, LONG_TEXT, optionalCount, optionalText, requiredText } from '@/lib/api/validation';

export const schema = z.object({
  activity: requiredText(200),
  duration: count.min(1, 'Enter at least 1 minute.'),
  distance: distance.nullish().transform(v => v ?? null),
  notes: optionalText(LONG_TEXT),
  muscleGroup: optionalText(200),
  exercisesCount: optionalCount,
  setsCount: optionalCount,
  repsCount: optionalCount,
  date: dateString,
});

export const own = (id: number, userId: number) =>
  found(prisma.fitnessLog.findFirst({ where: { id, userId } }), 'Workout');
