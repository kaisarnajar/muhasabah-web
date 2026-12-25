import { z } from 'zod';
import { deleteDebtRecord, markDebtPaid, markDebtPending } from '@/features/debts/actions';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { route } from '@/lib/api/route';
import { toDebtRecord } from '@/lib/api/serialize';

const own = (id: number, personId: number, userId: number) =>
  found(prisma.debtRecord.findFirst({ where: { id, personId, person: { userId } } }), 'Record');

export const PATCH = route(async ({ user, id, body }) => {
  await own(id('recordId'), id(), user.id);
  const { status } = await body(z.object({ status: z.enum(['PENDING', 'PAID']) }));
  await (status === 'PAID' ? markDebtPaid : markDebtPending)(id('recordId'), id());
  return toDebtRecord(await own(id('recordId'), id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id('recordId'), id(), user.id);
  await deleteDebtRecord(id('recordId'), id());
});
