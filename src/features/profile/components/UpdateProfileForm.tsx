'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Edit } from 'lucide-react';
import { updateProfile } from '@/features/auth/actions';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';

export default function UpdateProfileForm({ name, email }: { name: string; email: string }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState('');
  const close = () => { setIsOpen(false); setError(''); };

  const handleSave = async (data: FormData) => {
    setError('');
    const result = await updateProfile(data);
    if (result.error) {
      setError(result.error);
      throw new Error(result.error);
    }
    router.refresh();
  };

  return (
    <>
      <button type="button" className="secondary-btn" style={{ marginTop: '24px' }} onClick={() => setIsOpen(true)}>
        <Edit size={18} /> Edit name or email
      </button>
      {isOpen && (
        <Dialog title="Edit name or email" onClose={close}>
          <DialogForm onSave={handleSave} onClose={close}>
            <label className="field">
              Name
              <input name="name" className="search-input" defaultValue={name} autoComplete="name" required />
            </label>
            <label className="field">
              Email
              <input name="email" type="email" className="search-input" defaultValue={email} autoComplete="email" required />
              <small>You sign in with this email.</small>
            </label>
            {error && <p className="form-error" role="alert">{error}</p>}
          </DialogForm>
        </Dialog>
      )}
    </>
  );
}
