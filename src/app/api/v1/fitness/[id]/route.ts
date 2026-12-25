import { deleteFitnessLog, editFitnessLog } from '@/features/fitness/actions';
import { route } from '@/lib/api/route';
import { toFitnessLog } from '@/lib/api/serialize';
import { parseLocalDate } from '@/lib/dateUtils';
import { own, schema } from '../shared';

export const PUT = route(async ({ user, id, body }) => {
  await own(id(), user.id);
  const item = await body(schema);
  await editFitnessLog(
    id(), item.activity, item.duration, item.distance === null ? null : Number(item.distance), item.notes,
    parseLocalDate(item.date), item.muscleGroup, item.exercisesCount, item.setsCount, item.repsCount,
  );
  return toFitnessLog(await own(id(), user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await own(id(), user.id);
  await deleteFitnessLog(id());
});
