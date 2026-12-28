import Link from 'next/link';
import { redirect } from 'next/navigation';
import GoalHero from '@/components/dashboard/GoalHero';
import NextToday from '@/components/dashboard/NextToday';
import PrayerCountdown from '@/components/dashboard/PrayerCountdown';
import WeekendList from '@/components/dashboard/WeekendList';
import Sprout from '@/components/ui/Sprout';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { getHomeData } from '@/features/dashboard/home';
import { getSpiritualTodayData, seedDefaultSpiritualHabits } from '@/features/religious/actions';
import PrayerRow from '@/features/religious/components/PrayerRow';
import { minutesNow, PRAYERS } from '@/features/religious/prayers';
import { getWeekendTasks } from '@/features/tasks/actions';
import { mondayOf } from '@/features/tasks/weeks';
import { buildDaySlots } from '@/features/timetable/slots';
import { getTodayDateString } from '@/lib/dateUtils';
import { getHijriDateString } from '@/lib/hijri';
import { formatMoney } from '@/lib/money';

const LIST_LENGTH = 4;

export default async function TodayPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  await seedDefaultSpiritualHabits();
  const [home, deen, tasks] = await Promise.all([getHomeData(user), getSpiritualTodayData(getTodayDateString()), getWeekendTasks()]);
  const { income, spent, timetable, timings, todayStr, goals, topGoal } = home;
  const now = minutesNow();
  const week = mondayOf(new Date());

  const prayers = deen.habits.filter(habit => PRAYERS.some(prayer => prayer.name === habit.name));
  const weekend = tasks.map(({ id, title, logs }) => ({
    id, title, isDone: logs.some(log => log.status === 'DONE' && new Date(log.weekStartDate).toISOString().startsWith(week)),
  })).sort((a, b) => Number(a.isDone) - Number(b.isDone));
  const doneCount = weekend.filter(task => task.isDone).length;
  const otherGoals = goals.filter(goal => goal.id !== topGoal?.id && !goal.isCompleted).slice(0, LIST_LENGTH);

  return (
    <>
      <GoalHero
        goal={topGoal}
        goals={goals}
        today={todayStr}
        dateText={new Date(todayStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}
        hijri={getHijriDateString(new Date(), user.hijriOffset)}
      />

      <div className="container-max home">
        <section className="home-prayers">
          <div className="section-head">
            {timings ? <PrayerCountdown timings={timings} initialMinutes={now} /> : <h2>Prayers</h2>}
            <Link href="/religious" className="prayed">{prayers.filter(prayer => prayer.isCompleted).length} of 5 prayed</Link>
            <Link href="/religious?checkin=1" className="secondary-btn">Check in</Link>
          </div>
          <PrayerRow dateStr={todayStr} habits={deen.habits} timings={timings} />
          {!timings && (
            <p className="text-on-surface-variant" style={{ marginTop: '12px' }}>
              Set your place on the <Link href="/timetable" style={{ textDecoration: 'underline' }}>timetable</Link> to see prayer times.
            </p>
          )}
        </section>

        <section className="home-next">
          <div className="section-head"><h2>Next today</h2><Link href="/timetable">Whole day</Link></div>
          <NextToday slots={buildDaySlots(timetable, timings)} initialMinutes={now} />
        </section>

        <section className="home-tasks">
          <div className="section-head"><h2>This weekend</h2><Link href="/tasks">{doneCount} of {weekend.length} done</Link></div>
          {weekend.length > 0
            ? <WeekendList items={weekend.slice(0, LIST_LENGTH)} week={week} />
            : <p className="text-on-surface-variant">No weekend tasks yet.</p>}
        </section>

        <section className="home-money">
          <div className="section-head"><h2>Money</h2><Link href="/transactions">See all</Link></div>
          <p className="display num home-left">{formatMoney(income - spent)}</p>
          <p className="text-on-surface-variant">this month, {formatMoney(income)} in and {formatMoney(spent)} out</p>
          <div className="meter"><i style={{ width: `${income > 0 ? Math.min(100, Math.max(0, (1 - spent / income) * 100)) : 0}%` }} /></div>
        </section>

        {otherGoals.length > 0 && (
          <section className="home-goals">
            <div className="section-head"><h2>Other goals</h2><Link href="/goals">All goals</Link></div>
            <div className="goal-strip">
              {otherGoals.map(goal => (
                <Link key={goal.id} href="/goals"><Sprout progress={goal.progress} /><span>{goal.title}<small className="num">{goal.progress}%</small></span></Link>
              ))}
            </div>
          </section>
        )}

        <figure className="home-quote">
          <p className="arabic-text" lang="ar">
            حَاسِبُوا أَنْفُسَكُمْ قَبْلَ أَنْ تُحَاسَبُوا، وَزِنُوا أَعْمَالَكُمْ قَبْلَ أَنْ تُوزَنَ عَلَيْكُمْ
          </p>
          <blockquote style={{ margin: '12px 0' }}>
            “Hold yourselves accountable before you are held accountable, and weigh your deeds before they are weighed
            against you.”
          </blockquote>
          <figcaption className="text-on-surface-variant">Umar ibn al-Khattab رضي الله عنه</figcaption>
        </figure>
      </div>
    </>
  );
}
