import { deleteRelapseLog, updateRelapseLog } from '@/features/relapse/actions';
import { route } from '@/lib/api/route';
import { toRelapseLog } from '@/lib/api/serialize';
import { own, schema } from '../shared';

export const PUT = route(async ({ user, id, body }) => {
  await own(id(), user.id);
  const item = await body(schema);
  await updateRelapseLog(id(), item.date, item.notes);
  return toRelapseLog(await own(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id(), user.id);
  await deleteRelapseLog(id());
});
