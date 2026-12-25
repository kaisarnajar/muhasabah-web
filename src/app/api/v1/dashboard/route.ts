import { getDashboardData } from '@/features/dashboard/queries';
import { getDailyTasks } from '@/features/tasks/actions';
import { route } from '@/lib/api/route';
import {
  amount, day, optionalDay, time, toBook, toDua, toFitnessLog, toGoal, toTask, toTimetable, toTracker, toUser,
} from '@/lib/api/serialize';
import { getTodayDateString } from '@/lib/dateUtils';
import { spiritualDay } from '../spiritual/shared';

export const GET = route(async ({ user }) => {
  const today = getTodayDateString();
  const spiritual = await spiritualDay(user.id, today);
  const [data, tasks] = await Promise.all([getDashboardData(user), getDailyTasks(today)]);
  const { latestGoal, topGoal, latestDua, latestBook, latestFitnessLog, recovery } = data;
  const firstLines = (items: Array<{ date: Date; text: string }>) => items.map(i => ({ date: day(i.date), text: i.text }));

  return {
    date: today,
    user: toUser(user),
    prayerDay: data.prayerDay,
    spiritual,
    monthlyPrayerStats: data.monthlyPrayerStats,
    quranThisMonth: data.quran,
    recentGoodDeeds: firstLines(data.recentGoodDeeds),
    recentShortcomings: firstLines(data.recentShortcomings),
    tasks: tasks.map(toTask),
    topGoal: topGoal && toGoal(topGoal),
    latestGoal: latestGoal && toGoal(latestGoal),
    spending: {
      today: amount(data.spending.today),
      week: amount(data.spending.week),
      month: amount(data.spending.month),
      year: amount(data.spending.year),
    },
    ledger: { theyOweMe: amount(data.ledger.theyOweMe), iOweThem: amount(data.ledger.iOweThem) },
    recovery: { latest: recovery.latest && time(recovery.latest), streakDays: recovery.streakDays },
    timetable: toTimetable(data.timetable),
    trackers: data.trackers.map(toTracker),
    overdueTrackers: data.overdueTrackers.map(t => ({ ...t, lastDone: optionalDay(t.lastDone) })),
    upcomingIslamicEvents: data.upcomingIslamicEvents.map(({ event, status }) => ({
      id: event.id, title: event.title, dayLabel: event.dayLabel, description: event.description, status,
    })),
    latestDua: latestDua && toDua(latestDua),
    latestBook: latestBook && toBook(latestBook),
    latestFitnessLog: latestFitnessLog && toFitnessLog(latestFitnessLog),
  };
});
