import { deleteDua, updateDua } from '@/features/dua/actions';
import { route } from '@/lib/api/route';
import { toDua } from '@/lib/api/serialize';
import { own, schema } from '../shared';

export const PUT = route(async ({ user, id, body }) => {
  await own(id(), user.id);
  const item = await body(schema);
  await updateDua(id(), item.title, item.content, item.translation, item.category);
  return toDua(await own(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id(), user.id);
  await deleteDua(id());
});
