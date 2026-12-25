import type { Prisma } from '@prisma/client';
import prisma from '@/lib/prisma';
import { addDays, getTodayDateString, parseLocalDate } from '@/lib/dateUtils';

/** Tasks without a fixed day, plus those planned after tomorrow. */
export function flexibleTasksWhere(userId: number): Prisma.DailyTaskWhereInput {
  const tomorrow = parseLocalDate(addDays(getTodayDateString(), 1));
  return {
    userId,
    OR: [
      { category: { in: ['UPCOMING', 'LATER', 'SOMEDAY', 'UNDATED'] } },
      { targetDate: null },
      { targetDate: { gt: tomorrow } },
    ],
  };
}

const DEFAULT_WEEKEND_TASKS = [
  'Bathing', 'Ears Cleaning', 'Clothes Washing', 'Shoe Cleaning',
  'Washroom Cleaning', 'Room Cleaning', 'Beard Setting', 'Hands Nail Cutting',
  'Hair Removal', 'Feet Nail Cutting', 'Hair Cutting', 'Expense Tracker',
  'Tasks Tracker', 'Iron Clothes',
];

const DEFAULT_TRACKERS = ['Hands Nail Cutting', 'Feet Nail Cutting', 'Hair Removal', 'Haircut'];

/** An account with no weekend tasks starts with the default list. */
export async function ensureDefaultWeekendTasks(userId: number) {
  if (await prisma.weekendTask.count({ where: { userId } })) return;
  for (const title of DEFAULT_WEEKEND_TASKS) {
    await prisma.weekendTask.create({ data: { title, userId } });
  }
}

/** An account with no recurring trackers starts with the default list. */
export async function ensureDefaultTrackers(userId: number) {
  if (await prisma.recurringTracker.count({ where: { userId } })) return;
  await prisma.recurringTracker.createMany({
    data: DEFAULT_TRACKERS.map(title => ({ title, userId })),
    skipDuplicates: true,
  });
}
