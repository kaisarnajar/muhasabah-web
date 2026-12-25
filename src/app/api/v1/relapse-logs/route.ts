import { addRelapseLog } from '@/features/relapse/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toRelapseLog } from '@/lib/api/serialize';
import { pageParams, paginated } from '@/lib/api/validation';
import { own, schema } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.relapseLog.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ date: 'desc' }, { id: 'desc' }],
    }),
    prisma.relapseLog.count({ where }),
  ]);
  return paginated(items.map(toRelapseLog), total, page);
});

export const POST = route(async ({ user, body }) => {
  const item = await body(schema);
  const { id } = await addRelapseLog(item.date, item.notes);
  return created(toRelapseLog(await own(id, user.id)));
});
