import { Clock, ListChecks, Wallet } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import GoalHero from '@/components/dashboard/GoalHero';
import PrayerCountdown from '@/components/dashboard/PrayerCountdown';
import WeekendList from '@/components/dashboard/WeekendList';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { getHomeData } from '@/features/dashboard/home';
import { getSpiritualTodayData, seedDefaultSpiritualHabits } from '@/features/religious/actions';
import PrayerRow from '@/features/religious/components/PrayerRow';
import { minutesNow, PRAYERS } from '@/features/religious/prayers';
import { getWeekendTasks } from '@/features/tasks/actions';
import { mondayOf } from '@/features/tasks/weeks';
import DayTimeline from '@/features/timetable/components/DayTimeline';
import HijriDate from '@/features/timetable/components/HijriDate';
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
  const { income, spent, timings, todayStr } = home;
  const now = minutesNow();
  const week = mondayOf(new Date());

  const prayers = deen.habits.filter(habit => PRAYERS.some(prayer => prayer.name === habit.name));
  const weekend = tasks.map(({ id, title, logs }) => ({
    id, title, isDone: logs.some(log => log.status === 'DONE' && new Date(log.weekStartDate).toISOString().startsWith(week)),
  })).sort((a, b) => Number(a.isDone) - Number(b.isDone));
  const doneCount = weekend.filter(task => task.isDone).length;

  return (
    <>
      <GoalHero
        dateText={new Date(todayStr).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' })}
        hijri={getHijriDateString(new Date(), user.hijriOffset)}
      />

      <div className="container-max home">
        <section className="home-prayers">
          <div className="section-head">
            <div>
              {timings && <p className="kicker">Next prayer</p>}
              {timings ? <PrayerCountdown timings={timings} initialMinutes={now} /> : <h2>Prayers</h2>}
            </div>
            <Link href="/religious" className="prayed">{prayers.filter(prayer => prayer.isCompleted).length} of 5 prayed</Link>
            <Link href="/religious?checkin=1" className="primary-btn">Check in</Link>
          </div>
          <PrayerRow dateStr={todayStr} habits={deen.habits} timings={timings} initialMinutes={now} />
          {!timings && (
            <p className="text-on-surface-variant" style={{ marginTop: '12px' }}>
              Set your place in your <Link href="/profile" style={{ textDecoration: 'underline' }}>profile</Link> to see prayer times.
            </p>
          )}
        </section>

        <section className="home-day">
          <div className="section-head"><span className="card-icon"><Clock size={20} /></span><h2>My day</h2></div>
          <DayTimeline slots={buildDaySlots(timings)} initialMinutes={now} />
        </section>

        <section className="home-hijri"><HijriDate offset={user.hijriOffset} /></section>

        <section className="home-tasks">
          <div className="section-head"><span className="card-icon"><ListChecks size={20} /></span><h2>This weekend</h2><Link href="/tasks">{doneCount} of {weekend.length} done</Link></div>
          {weekend.length > 0
            ? <WeekendList items={weekend.slice(0, LIST_LENGTH)} week={week} />
            : <p className="text-on-surface-variant">No weekend tasks yet.</p>}
        </section>

        <section className="home-money">
          <div className="section-head"><span className="card-icon"><Wallet size={20} /></span><h2>Money</h2><Link href="/transactions">See all</Link></div>
          <p className="display num home-left">{formatMoney(income - spent)}</p>
          <p className="text-on-surface-variant">this month, {formatMoney(income)} in and {formatMoney(spent)} out</p>
          <div className="meter"><i style={{ width: `${income > 0 ? Math.min(100, Math.max(0, (1 - spent / income) * 100)) : 0}%` }} /></div>
        </section>
      </div>
    </>
  );
}
