import { getSpiritualTodayData } from '@/features/religious/actions';
import { ensureDefaultSpiritualHabits } from '@/features/religious/queries';
import { isDefaultSpiritualHabit, OPTIONAL_HABIT_NAMES, PRAYER_HABIT_NAMES } from '@/lib/spiritualHabits';

/** How a habit behaves, so the app doesn't have to know the names. */
export const habitTraits = (name: string) => ({
  isPrayer: PRAYER_HABIT_NAMES.has(name),
  isDefault: isDefaultSpiritualHabit(name),
  isOptional: OPTIONAL_HABIT_NAMES.has(name),
});

export async function spiritualDay(userId: number, date: string) {
  await ensureDefaultSpiritualHabits(userId);
  const { habits, ...notes } = await getSpiritualTodayData(date);
  return { date, habits: habits.map(h => ({ ...h, ...habitTraits(h.name) })), ...notes };
}
