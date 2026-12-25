'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import type { DebtStatus } from '@prisma/client';
import { requireUser } from '@/features/auth/requireUser';

/** The person must be the user's own: ids come from the client. */
async function assertOwnPerson(userId: number, personId: number) {
  const person = await prisma.person.findFirst({ where: { id: personId, userId }, select: { id: true } });
  if (!person) throw new Error('Person not found or unauthorized');
}

// --- PERSON ACTIONS ---
export async function getPersons() {
  const user = await requireUser();

  return await prisma.person.findMany({
    where: { userId: user.id },
    include: {
      debts: true,
    },
    orderBy: { name: 'asc' },
  });
}

export async function addPerson(formData: FormData) {
  const user = await requireUser();

  const name = formData.get('name') as string;
  if (!name) throw new Error('Name is required');

  const created = await prisma.person.create({
    data: { name, userId: user.id },
  });
  revalidatePath('/debts');
  return { id: created.id };
}

export async function deletePerson(id: number) {
  const user = await requireUser();

  await prisma.person.deleteMany({
    where: { id, userId: user.id },
  });
  revalidatePath('/debts');
}

export async function getPersonById(id: number) {
  const user = await requireUser();

  return await prisma.person.findFirst({
    where: { id, userId: user.id },
    include: {
      debts: {
        orderBy: { date: 'desc' }
      }
    }
  });
}

// --- DEBT RECORD ACTIONS ---
export async function addDebtRecord(formData: FormData) {
  const user = await requireUser();

  const personId = Number(formData.get('personId'));
  const amount = Number(formData.get('amount'));
  const typeStr = formData.get('type') as string;
  const dateStr = formData.get('date') as string;
  const notes = formData.get('notes') as string | null;

  if (!personId || !amount || !typeStr || !dateStr) {
    throw new Error('Missing required fields');
  }

  await assertOwnPerson(user.id, personId);

  const created = await prisma.debtRecord.create({
    data: {
      personId,
      amount,
      type: typeStr === 'CREDIT' ? 'CREDIT' : 'DEBIT',
      date: new Date(dateStr),
      status: 'PENDING',
      notes,
    }
  });

  revalidatePath('/debts');
  revalidatePath(`/debts/${personId}`);
  return { id: created.id };
}

async function setDebtStatus(id: number, personId: number, status: DebtStatus) {
  const user = await requireUser();
  await assertOwnPerson(user.id, personId);

  await prisma.debtRecord.updateMany({
    where: { id, personId },
    data: { status },
  });
  revalidatePath('/debts');
  revalidatePath(`/debts/${personId}`);
}

export async function markDebtPaid(id: number, personId: number) {
  await setDebtStatus(id, personId, 'PAID');
}

export async function markDebtPending(id: number, personId: number) {
  await setDebtStatus(id, personId, 'PENDING');
}

export async function deleteDebtRecord(id: number, personId: number) {
  const user = await requireUser();
  await assertOwnPerson(user.id, personId);

  await prisma.debtRecord.deleteMany({
    where: { id, personId }
  });
  revalidatePath('/debts');
  revalidatePath(`/debts/${personId}`);
}
