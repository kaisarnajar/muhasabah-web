import { z } from 'zod';
import { addGoal } from '@/features/goals/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toGoal } from '@/lib/api/serialize';
import { pageParams, paginated, toFormData } from '@/lib/api/validation';
import { goalSchema, ownGoal } from './schema';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.goal.findMany({
      where, orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }], skip: page.skip, take: page.take,
    }),
    prisma.goal.count({ where }),
  ]);
  return paginated(items.map(toGoal), total, page);
});

export const POST = route(async ({ user, body }) => {
  const { id } = await addGoal(toFormData(await body(goalSchema.extend({ reminders: z.boolean().default(false) }))));
  return created(toGoal(await ownGoal(id, user.id)));
});
