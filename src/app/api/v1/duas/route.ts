import { addDua } from '@/features/dua/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toDua } from '@/lib/api/serialize';
import { pageParams, paginated } from '@/lib/api/validation';
import { own, schema } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.dua.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.dua.count({ where }),
  ]);
  return paginated(items.map(toDua), total, page);
});

export const POST = route(async ({ user, body }) => {
  const item = await body(schema);
  const { id } = await addDua(item.title, item.content, item.translation, item.category);
  return created(toDua(await own(id, user.id)));
});
