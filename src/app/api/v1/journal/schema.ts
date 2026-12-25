import { z } from 'zod';
import prisma from '@/lib/prisma';
import { found } from '@/lib/api/guards';
import { dateString, LONG_TEXT, optionalText, requiredText, TITLE } from '@/lib/api/validation';

export const CATEGORIES = ['OFFICE', 'LEARNING', 'RELIGIOUS', 'MISC'] as const;

const detail = optionalText(TITLE);

export const entrySchema = z.object({
  content: requiredText(LONG_TEXT),
  subject: detail,
  project: detail,
  ticketId: detail,
  workType: detail,
  duration: detail,
  location: detail,
  activity: detail,
  tag: detail,
  date: dateString,
});

export const ownEntry = (id: number, userId: number) =>
  found(prisma.journalEntry.findFirst({ where: { id, userId } }), 'Entry');
