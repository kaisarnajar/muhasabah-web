import { z } from 'zod';
import { updateWeekendTaskStatus } from '@/features/tasks/actions';
import { parseLocalDate } from '@/lib/dateUtils';
import { ApiError } from '@/lib/api/errors';
import { route } from '@/lib/api/route';
import { toWeekendTask } from '@/lib/api/serialize';
import { pathDate } from '@/lib/api/validation';
import { ownWeekendTask } from '../../../shared';

/** A week is named by its Monday. UNMARKED removes the mark. */
export const PUT = route(async ({ user, params, id, body }) => {
  await ownWeekendTask(id(), user.id);
  const weekStart = pathDate(params.weekStart);
  if (parseLocalDate(weekStart).getUTCDay() !== 1) {
    throw new ApiError('validation_failed', 'A week starts on Monday.', { fields: { weekStart: 'Choose a Monday.' } });
  }
  const { status } = await body(z.object({ status: z.enum(['DONE', 'UNDONE', 'UNMARKED']) }));
  await updateWeekendTaskStatus(id(), status, weekStart);
  return toWeekendTask(await ownWeekendTask(id(), user.id));
});
