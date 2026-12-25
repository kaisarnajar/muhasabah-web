import { addBook } from '@/features/books/actions';
import prisma from '@/lib/prisma';
import { assertFolder } from '@/lib/api/folders';
import { created, route } from '@/lib/api/route';
import { toBook } from '@/lib/api/serialize';
import { pageParams, paginated } from '@/lib/api/validation';
import { folders, bookSchema, ownBook } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.book.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.book.count({ where }),
  ]);
  return paginated(items.map(toBook), total, page);
});

export const POST = route(async ({ user, body }) => {
  const item = await body(bookSchema);
  await assertFolder(folders, item.folderId, user.id);
  const { id } = await addBook(item.title, item.author, item.driveLink, item.notes, item.folderId);
  return created(toBook(await ownBook(id, user.id)));
});
