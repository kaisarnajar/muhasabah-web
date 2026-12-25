import { z } from 'zod';
import { addJournalEntry } from '@/features/journal/actions';
import prisma from '@/lib/prisma';
import { created, route } from '@/lib/api/route';
import { toJournalEntry } from '@/lib/api/serialize';
import { enumParam, pageParams, paginated, toFormData } from '@/lib/api/validation';
import { CATEGORIES, entrySchema, ownEntry } from './schema';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id, category: enumParam(query, 'category', CATEGORIES) };
  const [items, total] = await Promise.all([
    prisma.journalEntry.findMany({
      where, skip: page.skip, take: page.take,
      orderBy: [{ isPinned: 'desc' }, { date: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.journalEntry.count({ where }),
  ]);
  return paginated(items.map(toJournalEntry), total, page);
});

export const POST = route(async ({ user, body }) => {
  const { id } = await addJournalEntry(toFormData(await body(entrySchema.extend({ category: z.enum(CATEGORIES) }))));
  return created(toJournalEntry(await ownEntry(id, user.id)));
});
