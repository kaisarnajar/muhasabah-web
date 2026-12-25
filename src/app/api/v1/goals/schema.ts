import { z } from 'zod';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { dateString, LONG_TEXT, optionalText, requiredText, TITLE } from '@/lib/api/validation';

export const goalSchema = z.object({
  title: requiredText(TITLE),
  description: optionalText(LONG_TEXT),
  category: z.enum(['RELIGIOUS', 'CAREER', 'FINANCES', 'HEALTH', 'PERSONAL']),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  targetDate: dateString.nullish(),
});

export const progress = z.int('Use a whole number.').min(0, 'Use 0 to 100.').max(100, 'Use 0 to 100.');

export const ownGoal = (id: number, userId: number) =>
  found(prisma.goal.findFirst({ where: { id, userId } }), 'Goal');
