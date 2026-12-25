'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/features/auth/requireUser';

function transactionData(formData: FormData) {
  const amount = Number(formData.get('amount'));
  const description = formData.get('description') as string;
  const category = formData.get('category') as string;
  const dateStr = formData.get('date') as string;
  const typeStr = formData.get('type') as string;
  const type = typeStr === 'INCOME' ? 'INCOME' : 'EXPENSE';

  if (!amount || !description || !category || !dateStr) {
    throw new Error('All fields are required.');
  }

  return { amount, description, category, type, date: new Date(dateStr) } as const;
}

export async function getTransactions() {
  const user = await requireUser();

  return await prisma.transaction.findMany({
    where: { userId: user.id },
    orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
  });
}

export async function addTransaction(formData: FormData) {
  const user = await requireUser();

  const data = transactionData(formData);

  const created = await prisma.transaction.create({
    data: { ...data, userId: user.id },
  });
  revalidatePath('/transactions');
  revalidatePath('/');
  return { id: created.id };
}

export async function updateTransaction(id: number, formData: FormData) {
  const user = await requireUser();

  const data = transactionData(formData);

  await prisma.transaction.updateMany({
    where: { id, userId: user.id },
    data,
  });
  revalidatePath('/transactions');
  revalidatePath('/');
}

export async function deleteTransaction(id: number) {
  const user = await requireUser();

  await prisma.transaction.deleteMany({
    where: { id, userId: user.id },
  });
  revalidatePath('/transactions');
  revalidatePath('/');
}
