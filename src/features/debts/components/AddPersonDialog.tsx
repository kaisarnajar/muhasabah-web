'use client';

import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { addPerson } from '@/features/debts/actions';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';

export default function AddPersonDialog() {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="primary-btn"><UserPlus size={18} /> Add person</button>
      {isOpen && (
        <Dialog title="Add person" onClose={close} width={420}>
          <DialogForm onSave={addPerson} onClose={close}>
            <label className="field">
              Name
              <input name="name" className="search-input" required autoFocus />
            </label>
          </DialogForm>
        </Dialog>
      )}
    </>
  );
}
