import { addNote } from '@/features/notes/actions';
import prisma from '@/lib/prisma';
import { assertFolder } from '@/lib/api/folders';
import { created, route } from '@/lib/api/route';
import { toNote } from '@/lib/api/serialize';
import { pageParams, paginated } from '@/lib/api/validation';
import { folders, noteSchema, ownNote } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.note.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ isPinned: 'desc' }, { updatedAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.note.count({ where }),
  ]);
  return paginated(items.map(toNote), total, page);
});

export const POST = route(async ({ user, body }) => {
  const item = await body(noteSchema);
  await assertFolder(folders, item.folderId, user.id);
  const { id } = await addNote(item.title, item.content, item.folderId);
  return created(toNote(await ownNote(id, user.id)));
});
