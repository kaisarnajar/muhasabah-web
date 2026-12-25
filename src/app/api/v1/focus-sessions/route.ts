import { addFocusSession } from '@/features/tools/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toFocusSession } from '@/lib/api/serialize';
import { pageParams, paginated } from '@/lib/api/validation';
import { own, schema } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.focusSession.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ completedAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.focusSession.count({ where }),
  ]);
  return paginated(items.map(toFocusSession), total, page);
});

export const POST = route(async ({ user, body }) => {
  const item = await body(schema);
  const { id } = await addFocusSession(item.duration, item.label);
  return created(toFocusSession(await own(id, user.id)));
});
