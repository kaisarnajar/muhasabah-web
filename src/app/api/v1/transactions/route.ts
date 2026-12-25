import type { Prisma } from '@prisma/client';
import { addTransaction } from '@/features/transactions/actions';
import prisma from '@/lib/prisma';
import { parseLocalDate } from '@/lib/dateUtils';
import { created, route } from '@/lib/api/route';
import { toTransaction } from '@/lib/api/serialize';
import { dateParam, enumParam, pageParams, paginated, toFormData } from '@/lib/api/validation';
import { transactionSchema } from './schema';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const from = dateParam(query, 'from');
  const to = dateParam(query, 'to');
  const search = query.get('search')?.trim();
  const where: Prisma.TransactionWhereInput = {
    userId: user.id,
    type: enumParam(query, 'type', ['INCOME', 'EXPENSE'] as const),
    category: query.get('category') || undefined,
    date: { gte: from && parseLocalDate(from), lte: to && parseLocalDate(to) },
    ...(search ? {
      OR: [
        { description: { contains: search, mode: 'insensitive' } },
        { category: { contains: search, mode: 'insensitive' } },
      ],
    } : {}),
  };
  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.transaction.count({ where }),
  ]);
  return paginated(items.map(toTransaction), total, page);
});

export const POST = route(async ({ body }) => {
  const { id } = await addTransaction(toFormData(await body(transactionSchema)));
  return created(toTransaction(await prisma.transaction.findUniqueOrThrow({ where: { id } })));
});
