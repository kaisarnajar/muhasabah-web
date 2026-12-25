import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';

export const ownWeekendTask = (id: number, userId: number) =>
  found(prisma.weekendTask.findFirst({ where: { id, userId }, include: { logs: true } }), 'Weekend task');
