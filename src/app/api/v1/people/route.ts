import { z } from 'zod';
import { addPerson } from '@/features/debts/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { pageParams, paginated, requiredText, toFormData } from '@/lib/api/validation';
import { ownPerson, toPerson, withDebts } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.person.findMany({
      where, include: withDebts, orderBy: [{ name: 'asc' }, { id: 'asc' }], skip: page.skip, take: page.take,
    }),
    prisma.person.count({ where }),
  ]);
  return paginated(items.map(toPerson), total, page);
});

export const POST = route(async ({ user, body }) => {
  const { id } = await addPerson(toFormData(await body(z.object({ name: requiredText(200) }))));
  return created(toPerson(await ownPerson(id, user.id)));
});
