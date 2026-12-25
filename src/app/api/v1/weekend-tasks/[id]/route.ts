import { deleteWeekendTask } from '@/features/tasks/actions';
import { route } from '@/lib/api/route';
import { ownWeekendTask } from '../shared';

/** Also deletes the task's weekly marks. */
export const DELETE = route(async ({ user, id }) => {
  await ownWeekendTask(id(), user.id);
  await deleteWeekendTask(id());
});
