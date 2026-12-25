import { deleteDocument, updateDocument } from '@/features/documents/actions';
import { assertFolder } from '@/lib/api/folders';
import { route } from '@/lib/api/route';
import { toDocument } from '@/lib/api/serialize';
import { folders, documentSchema, ownDocument } from '../shared';

export const PUT = route(async ({ user, id, body }) => {
  await ownDocument(id(), user.id);
  const item = await body(documentSchema);
  await assertFolder(folders, item.folderId, user.id);
  await updateDocument(id(), item.title, item.link, item.notes, item.folderId);
  return toDocument(await ownDocument(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await ownDocument(id(), user.id);
  await deleteDocument(id());
});
