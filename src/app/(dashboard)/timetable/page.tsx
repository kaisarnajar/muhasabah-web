import { getAuthenticatedUser } from '@/features/auth/actions';
import TimetableForm from "@/features/timetable/components/TimetableForm";
import TimetableDashboardCard from '@/components/dashboard/TimetableDashboardCard';
import HijriDateDisplay from '@/components/ui/HijriDateDisplay';
import { redirect } from 'next/navigation';
import { getPrayerTimesAndMaghribStatus } from '@/features/timetable/actions';
import { getOrCreateTimeTable } from '@/features/timetable/queries';

export default async function TimetablePage() {
  const sessionUser = await getAuthenticatedUser();
  if (!sessionUser) {
    redirect('/login');
  }

  const user = sessionUser;
  const [timetable, prayerTimesData] = await Promise.all([
    getOrCreateTimeTable(user.id),
    getPrayerTimesAndMaghribStatus()
  ]);

  const { prayerTimes } = prayerTimesData;
  const baseOffset = user.hijriOffset ?? 0;

  const initialData = {
    ...timetable,
    latitude: user.latitude || null,
    longitude: user.longitude || null,
    locationName: user.locationName || null,
    calculationMethod: user.calculationMethod ?? 1,
    asrTiming: user.asrTiming ?? 0,
  };

  return (
    <div className="container-max" style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <HijriDateDisplay baseOffset={baseOffset} showControls={true} />

      <div className="w-full" style={{ marginBottom: '12px' }}>
        <TimetableDashboardCard timetable={initialData} prayerTimes={prayerTimes} />
      </div>

      <div className="w-full">
        <TimetableForm initialData={initialData} prayerTimes={prayerTimes} />
      </div>
    </div>
  );
}
