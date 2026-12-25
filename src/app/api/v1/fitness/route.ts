import { addFitnessLog } from '@/features/fitness/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toFitnessLog } from '@/lib/api/serialize';
import { pageParams, paginated } from '@/lib/api/validation';
import { parseLocalDate } from '@/lib/dateUtils';
import { own, schema } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.fitnessLog.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.fitnessLog.count({ where }),
  ]);
  return paginated(items.map(toFitnessLog), total, page);
});

export const POST = route(async ({ user, body }) => {
  const item = await body(schema);
  const { id } = await addFitnessLog(
    item.activity, item.duration, item.distance === null ? null : Number(item.distance), item.notes,
    parseLocalDate(item.date), item.muscleGroup, item.exercisesCount, item.setsCount, item.repsCount,
  );
  return created(toFitnessLog(await own(id, user.id)));
});
