import { getAuthenticatedUser } from '@/features/auth/actions';
import Facts from '@/components/ui/Facts';
import UpdateProfileForm from '@/features/profile/components/UpdateProfileForm';
import HijriAdjust from '@/features/timetable/components/HijriAdjust';
import PrayerSettings from '@/features/timetable/components/PrayerSettings';

export default async function Profile() {
  const user = await getAuthenticatedUser();
  if (!user) return null; // The layout sends visitors to the sign-in page

  return (
    <div className="container-max" style={{ maxWidth: '640px' }}>
      <h2 className="display" style={{ fontSize: '40px', lineHeight: 1.2, marginBottom: '16px' }}>{user.name}</h2>
      <Facts items={[
        ['Email', user.email],
        ['Here since', user.createdAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })],
      ]} />
      <UpdateProfileForm name={user.name} email={user.email} />
      <div className="section-head"><h2>Prayer times and Hijri date</h2></div>
      <div className="toolbar">
        <PrayerSettings
          locationName={user.locationName}
          hasLocation={user.latitude !== null}
          calculationMethod={user.calculationMethod ?? 1}
          asrTiming={user.asrTiming ?? 0}
        />
        <HijriAdjust offset={user.hijriOffset} />
      </div>
    </div>
  );
}
