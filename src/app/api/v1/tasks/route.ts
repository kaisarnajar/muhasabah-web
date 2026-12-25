import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import { addDailyTask } from '@/features/tasks/actions';
import { flexibleTasksWhere } from '@/features/tasks/queries';
import prisma from '@/lib/prisma';
import { parseLocalDate } from '@/lib/dateUtils';
import { created, route } from '@/lib/api/route';
import { toTask } from '@/lib/api/serialize';
import { dateParam, dateString, enumParam, pageParams, paginated, requiredText, TITLE, toFormData } from '@/lib/api/validation';

/** `date` lists one day, `view=flexible` the unscheduled and later ones, `view=history` every dated task. */
export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const date = dateParam(query, 'date');
  const view = enumParam(query, 'view', ['flexible', 'history'] as const);
  const where: Prisma.DailyTaskWhereInput = {
    ...(view === 'flexible' ? flexibleTasksWhere(user.id) : { userId: user.id }),
    ...(view === 'history' ? { targetDate: { not: null } } : {}),
    ...(date ? { targetDate: parseLocalDate(date) } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.dailyTask.findMany({
      where, skip: page.skip, take: page.take,
      orderBy: [...(view === 'history' ? [{ targetDate: 'desc' as const }] : []), { createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.dailyTask.count({ where }),
  ]);
  return paginated(items.map(toTask), total, page);
});

const schema = z.object({
  title: requiredText(TITLE),
  category: z.enum(['TODAY', 'TOMORROW', 'UPCOMING', 'LATER', 'SOMEDAY', 'UNDATED']).default('TODAY'),
  targetDate: dateString.nullish(),
});

/** Without a targetDate, TODAY and TOMORROW get their date in India time. */
export const POST = route(async ({ body }) => {
  const { title, category, targetDate } = await body(schema);
  const { id } = await addDailyTask(toFormData({ title, category, date: targetDate }));
  return created(toTask(await prisma.dailyTask.findUniqueOrThrow({ where: { id } })));
});
