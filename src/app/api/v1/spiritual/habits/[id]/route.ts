import { deleteSpiritualHabit } from '@/features/religious/actions';
import prisma from '@/lib/prisma';
import { ApiError } from '@/lib/api/errors';
import { found } from '@/lib/api/guards';
import { route } from '@/lib/api/route';
import { isDefaultSpiritualHabit } from '@/lib/spiritualHabits';

/** Also deletes the habit's whole history. */
export const DELETE = route(async ({ user, id }) => {
  const habit = await found(prisma.spiritualHabit.findFirst({ where: { id: id(), userId: user.id } }), 'Habit');
  if (isDefaultSpiritualHabit(habit.name)) {
    throw new ApiError('conflict', 'Default spiritual habits cannot be deleted.');
  }
  await deleteSpiritualHabit(habit.id);
});
