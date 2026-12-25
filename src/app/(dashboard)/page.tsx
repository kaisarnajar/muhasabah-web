import Link from 'next/link';
import { redirect } from 'next/navigation';
import NextToday from '@/components/dashboard/NextToday';
import PrayerCountdown from '@/components/dashboard/PrayerCountdown';
import TopGoalCard from '@/components/dashboard/TopGoalCard';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { getHomeData } from '@/features/dashboard/home';
import { getSpiritualTodayData, seedDefaultSpiritualHabits } from '@/features/religious/actions';
import PrayerWindows from '@/features/religious/components/PrayerWindows';
import { minutesNow } from '@/features/religious/windows';
import { buildDaySlots } from '@/features/timetable/slots';
import { formatDateForDisplay, getTodayDateString } from '@/lib/dateUtils';
import { getHijriDateString } from '@/lib/hijri';
import { formatMoney } from '@/lib/money';

export default async function TodayPage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  await seedDefaultSpiritualHabits();
  const [home, deen] = await Promise.all([getHomeData(user), getSpiritualTodayData(getTodayDateString())]);
  const { income, spent, timetable, timings, todayStr, goals, topGoal } = home;
  const now = minutesNow();

  return (
    <>
      <section className="wall">
        <div className="today-hero">
          <div>
            <p className="date">
              {formatDateForDisplay(todayStr, { weekday: 'long', day: 'numeric', month: 'long' })}
              <br />
              <Link href="/timetable">{getHijriDateString(new Date(), user.hijriOffset)}</Link>
            </p>
            {timings ? (
              <PrayerCountdown timings={timings} initialMinutes={now} />
            ) : (
              <p className="until" style={{ marginBottom: '24px' }}>
                Set your place on the <Link href="/timetable" style={{ textDecoration: 'underline' }}>timetable</Link> to
                see prayer times.
              </p>
            )}
            <Link href="/religious?checkin=1" className="primary-btn">Check in</Link>
          </div>
          <PrayerWindows dateStr={todayStr} habits={deen.habits} timings={timings} />
        </div>
      </section>

      <div className="container-max">
        <div className="today-columns">
          <section>
            <h2>Next today</h2>
            <NextToday slots={buildDaySlots(timetable, timings)} initialMinutes={now} />
          </section>

          <TopGoalCard topGoal={topGoal} allGoals={goals} />

          <section>
            <h2>Left this month</h2>
            <Link href="/transactions">
              <p className="display num" style={{ fontSize: '46px', lineHeight: 1.2 }}>{formatMoney(income - spent)}</p>
            </Link>
            <div className="row-list num">
              <div><span>In</span><span>{formatMoney(income)}</span></div>
              <div><span>Out</span><span>{formatMoney(spent)}</span></div>
            </div>
          </section>
        </div>

        <figure className="today-quote">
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
