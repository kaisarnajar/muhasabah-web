import { z } from 'zod';
import { deleteDailyTask, toggleDailyTask } from '@/features/tasks/actions';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { route } from '@/lib/api/route';
import { toTask } from '@/lib/api/serialize';

const own = (id: number, userId: number) => found(prisma.dailyTask.findFirst({ where: { id, userId } }), 'Task');

export const PATCH = route(async ({ user, id, body }) => {
  await own(id(), user.id);
  const { isCompleted } = await body(z.object({ isCompleted: z.boolean() }));
  await toggleDailyTask(id(), !isCompleted);
  return toTask(await own(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id(), user.id);
  await deleteDailyTask(id());
});
