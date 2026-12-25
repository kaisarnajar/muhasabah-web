import { z } from 'zod';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { count, optionalText, TITLE } from '@/lib/api/validation';

export const schema = z.object({
  duration: count.min(1, 'Enter at least 1 minute.'),
  label: optionalText(TITLE),
});

export const labelSchema = schema.pick({ label: true });

export const own = (id: number, userId: number) =>
  found(prisma.focusSession.findFirst({ where: { id, userId } }), 'Focus session');
