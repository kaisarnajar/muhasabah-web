import { z } from 'zod';
import { deleteJournalEntry, editJournalEntry, togglePinJournalEntry } from '@/features/journal/actions';
import { route } from '@/lib/api/route';
import { toJournalEntry } from '@/lib/api/serialize';
import { entrySchema, ownEntry } from '../schema';

/** The category can't be changed, as on the web. */
export const PUT = route(async ({ user, id, body }) => {
  await ownEntry(id(), user.id);
  const e = await body(entrySchema);
  await editJournalEntry(
    id(), e.content, e.subject, e.project, e.ticketId, e.workType, e.duration, e.location, e.activity, e.tag, e.date,
  );
  return toJournalEntry(await ownEntry(id(), user.id));
});

export const PATCH = route(async ({ user, id, body }) => {
  const { isPinned } = await body(z.object({ isPinned: z.boolean() }));
  const entry = await ownEntry(id(), user.id);
  if (entry.isPinned !== isPinned) await togglePinJournalEntry(entry.id);
  return toJournalEntry(await ownEntry(entry.id, user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await ownEntry(id(), user.id);
  await deleteJournalEntry(id());
});
