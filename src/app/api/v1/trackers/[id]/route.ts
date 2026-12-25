import { z } from 'zod';
import { deleteRecurringTracker, updateRecurringLastDone } from '@/features/tasks/actions';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { route } from '@/lib/api/route';
import { toTracker } from '@/lib/api/serialize';
import { dateString } from '@/lib/api/validation';

const own = (id: number, userId: number) =>
  found(prisma.recurringTracker.findFirst({ where: { id, userId } }), 'Tracker');

export const PATCH = route(async ({ user, id, body }) => {
  await own(id(), user.id);
  const { lastDone } = await body(z.object({ lastDone: dateString.nullable() }));
  await updateRecurringLastDone(id(), lastDone);
  return toTracker(await own(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id(), user.id);
  await deleteRecurringTracker(id());
});
