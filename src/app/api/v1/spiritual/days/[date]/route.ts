import { z } from 'zod';
import {
  saveSpiritualDayData, updateOtherActivities, updateQuranMemorization, updateShortcomings,
} from '@/features/religious/actions';
import prisma from '@/lib/prisma';
import { notFound } from '@/lib/api/errors';
import { assertNotFuture } from '@/lib/api/guards';
import { route } from '@/lib/api/route';
import { LONG_TEXT, pathDate, recordId } from '@/lib/api/validation';
import { PRAYER_HABIT_NAMES } from '@/lib/spiritualHabits';
import { spiritualDay } from '../../shared';

const note = z.string().max(LONG_TEXT, `Use at most ${LONG_TEXT} characters.`);

export const GET = route(async ({ user, params }) => spiritualDay(user.id, pathDate(params.date)));

/** Saves a whole day at once: the Ibadah register. */
export const PUT = route(async ({ user, params, body }) => {
  const date = pathDate(params.date);
  assertNotFuture(date);
  const { habits, otherActivities, shortcomings } = await body(z.object({
    habits: z.array(z.object({ id: recordId, isCompleted: z.boolean(), prayedWithJamaat: z.boolean() })).max(500),
    otherActivities: note,
    shortcomings: note,
  }));
  const own = await prisma.spiritualHabit.findMany({ where: { userId: user.id } });
  const names = new Map(own.map(h => [h.id, h.name]));
  if (habits.some(h => !names.has(h.id))) throw notFound('Habit');

  await saveSpiritualDayData(
    date,
    // Jamaat only means something for a completed daily prayer.
    habits.map(h => ({
      ...h, prayedWithJamaat: h.prayedWithJamaat && h.isCompleted && PRAYER_HABIT_NAMES.has(names.get(h.id)!),
    })),
    otherActivities,
    shortcomings,
  );
  return spiritualDay(user.id, date);
});

/** Changes only the notes that are sent. An empty text clears one. */
export const PATCH = route(async ({ user, params, body }) => {
  const date = pathDate(params.date);
  assertNotFuture(date);
  const changes = await body(z.object({ quranMemorization: note, otherActivities: note, shortcomings: note }).partial());
  if (changes.quranMemorization !== undefined) await updateQuranMemorization(date, changes.quranMemorization);
  if (changes.otherActivities !== undefined) await updateOtherActivities(date, changes.otherActivities);
  if (changes.shortcomings !== undefined) await updateShortcomings(date, changes.shortcomings);
  return spiritualDay(user.id, date);
});
