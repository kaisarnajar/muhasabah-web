import { addDocument } from '@/features/documents/actions';
import prisma from '@/lib/prisma';
import { assertFolder } from '@/lib/api/folders';
import { created, route } from '@/lib/api/route';
import { toDocument } from '@/lib/api/serialize';
import { pageParams, paginated } from '@/lib/api/validation';
import { folders, documentSchema, ownDocument } from './shared';

export const GET = route(async ({ user, query }) => {
  const page = pageParams(query);
  const where = { userId: user.id };
  const [items, total] = await Promise.all([
    prisma.document.findMany({
      where, skip: page.skip, take: page.take, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    }),
    prisma.document.count({ where }),
  ]);
  return paginated(items.map(toDocument), total, page);
});

export const POST = route(async ({ user, body }) => {
  const item = await body(documentSchema);
  await assertFolder(folders, item.folderId, user.id);
  const { id } = await addDocument(item.title, item.link, item.notes, item.folderId);
  return created(toDocument(await ownDocument(id, user.id)));
});
