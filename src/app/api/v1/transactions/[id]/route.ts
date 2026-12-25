import { deleteTransaction, updateTransaction } from '@/features/transactions/actions';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { route } from '@/lib/api/route';
import { toTransaction } from '@/lib/api/serialize';
import { toFormData } from '@/lib/api/validation';
import { transactionSchema } from '../schema';

const own = (id: number, userId: number) =>
  found(prisma.transaction.findFirst({ where: { id, userId } }), 'Transaction');

export const PUT = route(async ({ user, id, body }) => {
  await own(id(), user.id);
  await updateTransaction(id(), toFormData(await body(transactionSchema)));
  return toTransaction(await own(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id(), user.id);
  await deleteTransaction(id());
});
