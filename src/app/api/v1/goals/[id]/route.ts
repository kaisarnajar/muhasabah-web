import { z } from 'zod';
import { deleteGoal, editGoal, toggleGoal, updateGoalProgress } from '@/features/goals/actions';
import { route } from '@/lib/api/route';
import { toGoal } from '@/lib/api/serialize';
import { toFormData } from '@/lib/api/validation';
import { goalSchema, ownGoal, progress } from '../schema';

/** Progress 100 completes the goal, anything less reopens it. */
export const PUT = route(async ({ user, id, body }) => {
  await ownGoal(id(), user.id);
  await editGoal(id(), toFormData(await body(goalSchema.extend({ progress }))));
  return toGoal(await ownGoal(id(), user.id));
});

/** Completing sets progress to 100, and reopening sets it to 0. */
export const PATCH = route(async ({ user, id, body }) => {
  const goal = await ownGoal(id(), user.id);
  const change = await body(z.union([z.strictObject({ isCompleted: z.boolean() }), z.strictObject({ progress })],
    'Send either isCompleted or progress.'));
  if ('progress' in change) await updateGoalProgress(goal.id, change.progress);
  else if (change.isCompleted !== goal.isCompleted) await toggleGoal(goal.id, goal.isCompleted);
  return toGoal(await ownGoal(goal.id, user.id));
});

export const DELETE = route(async ({ user, id }) => {
  await ownGoal(id(), user.id);
  await deleteGoal(id());
});
