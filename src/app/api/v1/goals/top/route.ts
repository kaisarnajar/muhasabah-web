import { z } from 'zod';
import { selectExistingTopGoal, setTopGoalNote } from '@/features/goals/actions';
import prisma from '@/lib/prisma';
import { route } from '@/lib/api/route';
import { toGoal } from '@/lib/api/serialize';
import { LONG_TEXT, optionalText, recordId, requiredText, TITLE } from '@/lib/api/validation';
import { ownGoal } from '../schema';

const schema = z.object({
  goalId: recordId.nullish(),
  title: requiredText(TITLE).optional(),
  description: optionalText(LONG_TEXT),
});

/**
 * `{ goalId }` picks a goal, `{ goalId: null }` clears it, `{ title, description }` creates one,
 * and `{ goalId, title, description }` also rewrites the goal's text.
 */
export const PUT = route(async ({ user, body }) => {
  const { goalId, title, description } = await body(schema);
  if (goalId) await ownGoal(goalId, user.id);
  if (title) await setTopGoalNote(title, description, goalId ?? undefined);
  else await selectExistingTopGoal(goalId ?? 0);
  const goal = await prisma.goal.findFirst({ where: { userId: user.id, isTopGoal: true } });
  return { goal: goal && toGoal(goal) };
});
