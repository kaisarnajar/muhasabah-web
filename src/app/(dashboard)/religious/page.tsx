import { redirect } from 'next/navigation';
import { getAuthenticatedUser } from '@/features/auth/actions';
import { getSpiritualTodayData, getSpiritualHistory, getSpiritualHabits, seedDefaultSpiritualHabits } from '@/features/religious/actions';
import SpiritualDashboard from '@/features/religious/components/SpiritualDashboard';
import { fetchPrayerDays } from '@/features/timetable/queries';
import { getTodayDateString } from '@/lib/dateUtils';

export default async function ReligiousPage(props: { searchParams?: Promise<{ [key: string]: string | undefined }> }) {
  const user = await getAuthenticatedUser();
  if (!user) redirect('/login');

  await seedDefaultSpiritualHabits();

  const dateStr = getTodayDateString();
  const [searchParams, todayData, history, allHabits, prayerDays] = await Promise.all([
    props.searchParams,
    getSpiritualTodayData(dateStr),
    getSpiritualHistory(),
    getSpiritualHabits(),
    fetchPrayerDays(user, dateStr),
  ]);

  return (
    <div className="container-max">
      <SpiritualDashboard
        dateStr={dateStr}
        initialTodayData={todayData}
        initialHistory={history}
        allHabits={allHabits}
        timings={prayerDays?.[0]?.timings ?? null}
        startCheckIn={searchParams?.checkin === '1'}
      />
    </div>
  );
}
