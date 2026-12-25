import { z } from 'zod';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { LONG_TEXT, optionalText, requiredText, TITLE } from '@/lib/api/validation';

export const schema = z.object({
  title: requiredText(TITLE),
  content: requiredText(LONG_TEXT),
  translation: optionalText(LONG_TEXT),
  category: z.enum(['PERSONAL', 'FAMILY', 'CAREER', 'GENERAL']),
});

export const own = (id: number, userId: number) =>
  found(prisma.dua.findFirst({ where: { id, userId } }), 'Dua');
