import { z } from 'zod';
import { deleteNote, togglePinNote, updateNote } from '@/features/notes/actions';
import { assertFolder } from '@/lib/api/folders';
import { route } from '@/lib/api/route';
import { toNote } from '@/lib/api/serialize';
import { folders, noteSchema, ownNote } from '../shared';

export const PUT = route(async ({ user, id, body }) => {
  await ownNote(id(), user.id);
  const item = await body(noteSchema);
  await assertFolder(folders, item.folderId, user.id);
  await updateNote(id(), item.title, item.content, item.folderId);
  return toNote(await ownNote(id(), user.id));
});

export const PATCH = route(async ({ user, id, body }) => {
  const { isPinned } = await body(z.object({ isPinned: z.boolean() }));
  const note = await ownNote(id(), user.id);
  if (note.isPinned !== isPinned) await togglePinNote(note.id);
  return toNote(await ownNote(note.id, user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await ownNote(id(), user.id);
  await deleteNote(id());
});
