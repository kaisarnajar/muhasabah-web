import { z } from 'zod';
import { addDebtRecord } from '@/features/debts/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toDebtRecord } from '@/lib/api/serialize';
import { dateString, LONG_TEXT, money, optionalText, toFormData } from '@/lib/api/validation';
import { ownPerson } from '../../shared';

const schema = z.object({
  amount: money,
  type: z.enum(['CREDIT', 'DEBIT']),
  date: dateString,
  notes: optionalText(LONG_TEXT),
});

export const POST = route(async ({ user, id, body }) => {
  const person = await ownPerson(id(), user.id);
  const record = await addDebtRecord(toFormData({ ...await body(schema), personId: person.id }));
  return created(toDebtRecord(await prisma.debtRecord.findUniqueOrThrow({ where: { id: record.id } })));
});
