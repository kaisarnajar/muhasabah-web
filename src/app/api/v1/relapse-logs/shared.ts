import { z } from 'zod';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { LONG_TEXT, optionalText, timestamp } from '@/lib/api/validation';

export const schema = z.object({
  date: timestamp,
  notes: optionalText(LONG_TEXT),
});

export const own = (id: number, userId: number) =>
  found(prisma.relapseLog.findFirst({ where: { id, userId } }), 'Log');
