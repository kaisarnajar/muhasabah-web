import { Prisma, type User } from '@prisma/client';
import prisma from '@/lib/prisma';
import { addDays, getLocalDateString, parseLocalDate } from '@/lib/dateUtils';
import { getUpcomingIslamicEvents } from '@/lib/islamicEvents';
import { fetchPrayerDays, getOrCreateTimeTable } from '@/features/timetable/queries';

const DAY_MS = 24 * 60 * 60 * 1000;
const TRACKER_MAX_DAYS = 35;
const TRACKERS_WITH_ALERT = ['Trim Toenails', 'Remove Body Hair', 'Trim Fingernails'];
const STATS_PRAYERS = ['Fajr', 'Zuhur', 'Asr', 'Maghrib', 'Isha', 'Tahajjud'];

/** Expenses from the start of today, this week (from Sunday), this month and this year, in India time. */
export async function getSpending(userId: number, todayStr: string) {
  const weekday = parseLocalDate(todayStr).getUTCDay();
  const since = async (dateStr: string) => {
    const { _sum } = await prisma.transaction.aggregate({
      where: { userId, type: 'EXPENSE', date: { gte: parseLocalDate(dateStr) } },
      _sum: { amount: true },
    });
    return _sum.amount ?? new Prisma.Decimal(0);
  };
  const [today, week, month, year] = await Promise.all([
    since(todayStr),
    since(addDays(todayStr, -weekday)),
    since(`${todayStr.substring(0, 7)}-01`),
    since(`${todayStr.substring(0, 4)}-01-01`),
  ]);
  return { today, week, month, year };
}

/** Net balance per person: credit is money they owe the user, debit is money the user owes them. */
export function netBalance(debts: Array<{ type: 'CREDIT' | 'DEBIT'; amount: Prisma.Decimal }>): Prisma.Decimal {
  return debts.reduce(
    (net, debt) => (debt.type === 'CREDIT' ? net.plus(debt.amount) : net.minus(debt.amount)),
    new Prisma.Decimal(0),
  );
}

export function ledgerTotals(persons: Array<{ debts: Parameters<typeof netBalance>[0] }>) {
  let theyOweMe = new Prisma.Decimal(0);
  let iOweThem = new Prisma.Decimal(0);
  for (const person of persons) {
    const net = netBalance(person.debts);
    if (net.greaterThan(0)) theyOweMe = theyOweMe.plus(net);
    else iOweThem = iOweThem.plus(net.abs());
  }
  return { theyOweMe, iOweThem };
}

/** Whole days since the latest logged occurrence; null when nothing was ever logged. */
export function recoveryStreakDays(latest: Date | null | undefined, now: Date): number | null {
  if (!latest) return null;
  return Math.max(0, Math.floor((now.getTime() - latest.getTime()) / DAY_MS));
}

export function overdueTrackers(trackers: Array<{ title: string; lastDone: Date | null }>, now: Date) {
  return trackers
    .filter(t => TRACKERS_WITH_ALERT.includes(t.title))
    .map(t => ({
      title: t.title,
      // Never done counts as just overdue.
      days: t.lastDone ? Math.floor((now.getTime() - t.lastDone.getTime()) / DAY_MS) : TRACKER_MAX_DAYS + 1,
      lastDone: t.lastDone,
    }))
    .filter(t => t.days > TRACKER_MAX_DAYS);
}

function firstLines(logs: Array<{ date: Date; text: string | null }>) {
  return logs
    .filter((l): l is { date: Date; text: string } => !!l.text?.trim())
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, 3)
    .map(({ date, text }) => {
      const line = text.split('\n')[0].trim();
      return { date, text: line.length > 50 ? line.substring(0, 47) + '...' : line };
    });
}

/** Everything the dashboard shows, for the web page and the mobile home screen. */
export async function getDashboardData(user: User, now: Date = new Date()) {
  const userId = user.id;
  const todayStr = getLocalDateString(now);
  const monthStart = parseLocalDate(`${todayStr.substring(0, 7)}-01`);
  const daysElapsed = Number(todayStr.substring(8));

  const [
    spending, timetable, monthLogs, monthDayLogs, latestGoal, explicitTopGoal, allGoals,
    latestDua, latestBook, latestRelapse, latestFitnessLog, persons, trackers, prayerDays,
  ] = await Promise.all([
    getSpending(userId, todayStr),
    getOrCreateTimeTable(userId),
    prisma.spiritualHabitLog.findMany({
      where: { habit: { userId }, date: { gte: monthStart }, isCompleted: true },
      select: { date: true, habit: { select: { name: true } } },
    }),
    prisma.spiritualDayLog.findMany({ where: { userId, date: { gte: monthStart } } }),
    prisma.goal.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.goal.findFirst({ where: { userId, isTopGoal: true } }),
    prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, title: true, description: true, category: true },
    }),
    prisma.dua.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.book.findFirst({ where: { userId }, orderBy: { createdAt: 'desc' } }),
    prisma.relapseLog.findFirst({ where: { userId }, orderBy: { date: 'desc' } }),
    prisma.fitnessLog.findFirst({ where: { userId }, orderBy: { date: 'desc' } }),
    prisma.person.findMany({ where: { userId }, include: { debts: true } }),
    prisma.recurringTracker.findMany({ where: { userId }, orderBy: { title: 'asc' } }),
    fetchPrayerDays(user, todayStr),
  ]);

  const monthlyPrayerStats = STATS_PRAYERS.map(name => {
    const days = new Set(monthLogs.filter(l => l.habit.name === name).map(l => l.date.getTime()));
    return { name, rate: Math.min(100, Math.round((days.size / daysElapsed) * 100)) };
  });

  let quranVerses = 0;
  const quranSurahs = new Set<number>();
  for (const { quranMemorization } of monthDayLogs) {
    if (!quranMemorization) continue;
    try {
      const parsed = JSON.parse(quranMemorization);
      if (parsed && typeof parsed === 'object' && 'surahNumber' in parsed) {
        const count = parsed.toVerse - parsed.fromVerse + 1;
        if (count > 0) quranVerses += count;
        quranSurahs.add(parsed.surahNumber);
      }
    } catch {
      // Older entries are free text and have no verse count.
    }
  }

  return {
    todayStr,
    spending,
    timetable,
    prayerDay: prayerDays?.[0] ?? null,
    monthlyPrayerStats,
    quran: { verses: quranVerses, surahs: quranSurahs.size },
    recentGoodDeeds: firstLines(monthDayLogs.map(l => ({ date: l.date, text: l.otherActivities }))),
    recentShortcomings: firstLines(monthDayLogs.map(l => ({ date: l.date, text: l.shortcomings }))),
    latestGoal,
    topGoal: explicitTopGoal ?? latestGoal,
    allGoals,
    latestDua,
    latestBook,
    latestFitnessLog,
    recovery: { latest: latestRelapse?.date ?? null, streakDays: recoveryStreakDays(latestRelapse?.date, now) },
    ledger: ledgerTotals(persons),
    trackers,
    overdueTrackers: overdueTrackers(trackers, now),
    upcomingIslamicEvents: getUpcomingIslamicEvents(now, user.hijriOffset, 2),
  };
}

