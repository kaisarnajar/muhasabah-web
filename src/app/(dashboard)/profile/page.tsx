import { getAuthenticatedUser } from '@/features/auth/actions';
import { User } from 'lucide-react';
import UpdateProfileForm from "@/features/profile/components/UpdateProfileForm";

export default async function Profile() {
  const user = await getAuthenticatedUser();
  if (!user) return null; // Middleware will handle redirect

  return (
    <div className="container-max">
      <div className="grid-container">
        <div className="card col-span-12" style={{ padding: '24px' }}>
          <h2 className="text-title-lg" style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--c-primary)' }}>
            <User size={24} />
            Personal Details
          </h2>
          
          <UpdateProfileForm initialName={user.name} initialEmail={user.email} />

          <div style={{ marginTop: '24px' }}>
            <span className="text-label-sm text-on-surface-variant">MEMBER SINCE</span>
            <div className="text-body-lg" style={{ marginTop: '4px' }}>
              {new Date(user.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
