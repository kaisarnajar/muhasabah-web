import type { User } from '@prisma/client';
import prisma from '@/lib/prisma';
import { getLocalDateString, parseLocalDate } from '@/lib/dateUtils';
import { fetchPrayerDays } from '@/features/timetable/queries';

/** What the web home page shows; the mobile app has its own, larger summary in getDashboardData. */
export async function getHomeData(user: User, now: Date = new Date()) {
  const todayStr = getLocalDateString(now);
  const monthStart = parseLocalDate(`${todayStr.substring(0, 7)}-01`);
  const total = async (type: 'INCOME' | 'EXPENSE') => {
    const { _sum } = await prisma.transaction.aggregate({
      where: { userId: user.id, type, date: { gte: monthStart } },
      _sum: { amount: true },
    });
    return Number(_sum.amount ?? 0);
  };

  const [income, spent, prayerDays] = await Promise.all([
    total('INCOME'),
    total('EXPENSE'),
    fetchPrayerDays(user, todayStr),
  ]);

  return {
    todayStr,
    income,
    spent,
    timings: prayerDays?.[0]?.timings ?? null,
  };
}
