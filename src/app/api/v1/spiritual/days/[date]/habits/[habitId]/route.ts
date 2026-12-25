import { z } from 'zod';
import { setPrayerStatus, toggleSpiritualHabit } from '@/features/religious/actions';
import prisma from '@/lib/prisma';
import { ApiError } from '@/lib/api/errors';
import { assertNotFuture, found } from '@/lib/api/guards';
import { route } from '@/lib/api/route';
import { pathDate } from '@/lib/api/validation';
import { PRAYER_HABIT_NAMES } from '@/lib/spiritualHabits';
import { spiritualDay } from '../../../../shared';

const schema = z.object({ status: z.enum(['NONE', 'DONE', 'INDIVIDUAL', 'JAMAAT']) });

/** The five prayers take NONE, INDIVIDUAL or JAMAAT. Every other habit takes NONE or DONE. */
export const PUT = route(async ({ user, params, id, body }) => {
  const date = pathDate(params.date);
  assertNotFuture(date);
  const habit = await found(
    prisma.spiritualHabit.findFirst({ where: { id: id('habitId'), userId: user.id } }), 'Habit',
  );
  const { status } = await body(schema);
  const isPrayer = PRAYER_HABIT_NAMES.has(habit.name);
  if (status !== 'NONE' && (status === 'DONE') === isPrayer) {
    throw new ApiError('validation_failed', 'This status does not fit the habit.', {
      fields: { status: isPrayer ? 'Use NONE, INDIVIDUAL or JAMAAT.' : 'Use NONE or DONE.' },
    });
  }
  if (isPrayer) await setPrayerStatus(date, habit.id, status as 'NONE' | 'INDIVIDUAL' | 'JAMAAT');
  else await toggleSpiritualHabit(date, habit.id, status === 'NONE');
  return spiritualDay(user.id, date);
});
