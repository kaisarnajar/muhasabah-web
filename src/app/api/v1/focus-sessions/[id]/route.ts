import { deleteFocusSession, updateFocusSessionLabel } from '@/features/tools/actions';
import { route } from '@/lib/api/route';
import { toFocusSession } from '@/lib/api/serialize';
import { own, labelSchema } from '../shared';

export const PATCH = route(async ({ user, id, body }) => {
  await own(id(), user.id);
  const item = await body(labelSchema);
  await updateFocusSessionLabel(id(), item.label);
  return toFocusSession(await own(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id(), user.id);
  await deleteFocusSession(id());
});
