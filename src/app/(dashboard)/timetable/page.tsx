import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { minutesNow } from '@/features/religious/windows';
import { getPrayerTimesAndMaghribStatus } from '@/features/timetable/actions';
import DayTimeline from '@/features/timetable/components/DayTimeline';
import HijriDate from '@/features/timetable/components/HijriDate';
import TimetableForm from '@/features/timetable/components/TimetableForm';
import { getOrCreateTimeTable } from '@/features/timetable/queries';
import { buildDaySlots } from '@/features/timetable/slots';

export default async function TimetablePage() {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  const [timetable, { prayerTimes }] = await Promise.all([
    getOrCreateTimeTable(user.id),
    getPrayerTimesAndMaghribStatus(),
  ]);

  return (
    <div className="container-max with-side">
      <section>
        <div className="toolbar">
          <TimetableForm
            timetable={timetable}
            prayerSettings={{
              locationName: user.locationName,
              hasLocation: user.latitude !== null,
              calculationMethod: user.calculationMethod ?? 1,
              asrTiming: user.asrTiming ?? 0,
            }}
          />
        </div>
        <DayTimeline slots={buildDaySlots(timetable, prayerTimes)} initialMinutes={minutesNow()} />
      </section>
      <HijriDate offset={user.hijriOffset ?? 0} />
    </div>
  );
}
