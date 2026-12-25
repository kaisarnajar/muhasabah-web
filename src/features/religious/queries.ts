import prisma from '@/lib/prisma';
import { DEFAULT_HABIT_ORDER } from '@/lib/spiritualHabits';

/** Quran memorization moved from a habit to a daily note, so the old habit is removed. */
const RETIRED_HABITS = ['Quran Memorisation', 'Quran Memorization'];

/** Makes sure the five prayers and Azkaar exist. Writes only when something is missing. */
export async function ensureDefaultSpiritualHabits(userId: number) {
  const habits = await prisma.spiritualHabit.findMany({ where: { userId }, select: { name: true } });
  const names = new Set(habits.map(h => h.name));

  if (RETIRED_HABITS.some(name => names.has(name))) {
    await prisma.spiritualHabit.deleteMany({ where: { userId, name: { in: RETIRED_HABITS } } });
  }
  const missing = DEFAULT_HABIT_ORDER.filter(name => !names.has(name));
  if (missing.length) {
    await prisma.spiritualHabit.createMany({ data: missing.map(name => ({ name, userId })), skipDuplicates: true });
  }
}
