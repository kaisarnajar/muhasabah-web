import type { DebtRecord, Person } from '@prisma/client';
import { netBalance } from '@/features/dashboard/queries';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { amount, time, toDebtRecord } from '@/lib/api/serialize';

export const toPerson = (p: Person & { debts: DebtRecord[] }) => ({
  id: p.id,
  name: p.name,
  createdAt: time(p.createdAt),
  // Positive: they owe the user. Paid records still count, as on the web.
  netBalance: amount(netBalance(p.debts)),
  records: p.debts.map(toDebtRecord),
});

export const withDebts = { debts: { orderBy: [{ date: 'desc' as const }, { id: 'desc' as const }] } };

export const ownPerson = (id: number, userId: number) =>
  found(prisma.person.findFirst({ where: { id, userId }, include: withDebts }), 'Person');
