import { z } from 'zod';
import { addWeekendTask, getWeekendTasks } from '@/features/tasks/actions';
import { ensureDefaultWeekendTasks } from '@/features/tasks/queries';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toWeekendTask } from '@/lib/api/serialize';
import { requiredText, TITLE } from '@/lib/api/validation';

/** Every weekend task with its weekly marks. Tasks sharing a title show once, as on the web. */
export const GET = route(async ({ user }) => {
  await ensureDefaultWeekendTasks(user.id);
  const tasks = await getWeekendTasks();
  return { items: [...new Map(tasks.map(t => [t.title, t])).values()].map(toWeekendTask) };
});

export const POST = route(async ({ body }) => {
  const { title } = await body(z.object({ title: requiredText(TITLE) }));
  const { id } = await addWeekendTask(title);
  return created(toWeekendTask(await prisma.weekendTask.findUniqueOrThrow({ where: { id }, include: { logs: true } })));
});
