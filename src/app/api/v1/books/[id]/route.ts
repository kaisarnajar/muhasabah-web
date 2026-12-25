import { deleteBook, updateBook } from '@/features/books/actions';
import { assertFolder } from '@/lib/api/folders';
import { route } from '@/lib/api/route';
import { toBook } from '@/lib/api/serialize';
import { folders, bookSchema, ownBook } from '../shared';

export const PUT = route(async ({ user, id, body }) => {
  await ownBook(id(), user.id);
  const item = await body(bookSchema);
  await assertFolder(folders, item.folderId, user.id);
  await updateBook(id(), item.title, item.author, item.driveLink, item.notes, item.folderId);
  return toBook(await ownBook(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await ownBook(id(), user.id);
  await deleteBook(id());
});
