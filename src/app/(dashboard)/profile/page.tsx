import { getAuthenticatedUser } from '@/features/auth/actions';
import Facts from '@/components/ui/Facts';
import UpdateProfileForm from '@/features/profile/components/UpdateProfileForm';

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
    </div>
  );
}
