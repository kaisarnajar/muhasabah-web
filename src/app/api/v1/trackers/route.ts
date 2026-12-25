import { z } from 'zod';
import { addRecurringTracker, getRecurringTrackers } from '@/features/tasks/actions';
import { ensureDefaultTrackers } from '@/features/tasks/queries';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toTracker } from '@/lib/api/serialize';
import { requiredText, TITLE } from '@/lib/api/validation';

export const GET = route(async ({ user }) => {
  await ensureDefaultTrackers(user.id);
  return { items: (await getRecurringTrackers()).map(toTracker) };
});

export const POST = route(async ({ body }) => {
  const { title } = await body(z.object({ title: requiredText(TITLE) }));
  const { id } = await addRecurringTracker(title);
  return created(toTracker(await prisma.recurringTracker.findUniqueOrThrow({ where: { id } })));
});
