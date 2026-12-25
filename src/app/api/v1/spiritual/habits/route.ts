import { z } from 'zod';
import { addSpiritualHabit, getSpiritualHabits } from '@/features/religious/actions';
import { ensureDefaultSpiritualHabits } from '@/features/religious/queries';
import { created, route } from '@/lib/api/route';
import { requiredText } from '@/lib/api/validation';
import { habitTraits } from '../shared';

export const GET = route(async ({ user }) => {
  await ensureDefaultSpiritualHabits(user.id);
  const habits = await getSpiritualHabits();
  return { items: habits.map(({ id, name }) => ({ id, name, ...habitTraits(name) })) };
});

export const POST = route(async ({ body }) => {
  const { name } = await body(z.object({ name: requiredText(200) }));
  const { id } = await addSpiritualHabit(name);
  return created({ id, name, ...habitTraits(name) });
});
