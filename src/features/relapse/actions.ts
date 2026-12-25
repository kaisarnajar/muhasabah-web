'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import { requireUser } from '@/features/auth/requireUser';

export async function getRelapseLogs() {
  const user = await requireUser();

  return await prisma.relapseLog.findMany({
    where: { userId: user.id },
    orderBy: { date: 'desc' },
  });
}

export async function addRelapseLog(date: Date, notes: string | null) {
  const user = await requireUser();

  const created = await prisma.relapseLog.create({
    data: {
      date: new Date(date),
      notes: notes?.trim() || null,
      userId: user.id,
    },
  });
  revalidatePath('/relapse');
  revalidatePath('/');
  return { id: created.id };
}

export async function updateRelapseLog(id: number, date: Date, notes: string | null) {
  const user = await requireUser();

  await prisma.relapseLog.updateMany({
    where: { id, userId: user.id },
    data: {
      date: new Date(date),
      notes: notes?.trim() || null,
    },
  });
  revalidatePath('/relapse');
  revalidatePath('/');
}

export async function deleteRelapseLog(id: number) {
  const user = await requireUser();

  await prisma.relapseLog.deleteMany({
    where: { id, userId: user.id },
  });
  revalidatePath('/relapse');
  revalidatePath('/');
}
