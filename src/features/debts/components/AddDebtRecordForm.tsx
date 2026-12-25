'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { addDebtRecord } from '@/features/debts/actions';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import { getTodayDateString } from '@/lib/dateUtils';

export default function AddDebtRecordForm({ personId }: { personId: number }) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="primary-btn"><Plus size={18} /> Add an entry</button>
      {isOpen && (
        <Dialog title="Add an entry" onClose={close}>
          <DialogForm onSave={addDebtRecord} onClose={close}>
            <input type="hidden" name="personId" value={personId} />
            <label className="field">
              What happened
              <select name="type" className="search-input">
                <option value="CREDIT">I gave them money</option>
                <option value="DEBIT">I took money from them</option>
              </select>
            </label>
            <div className="pair">
              <label className="field">
                Amount in ₹
                <input name="amount" type="number" step="0.01" min="0" inputMode="decimal" className="search-input num" required autoFocus />
              </label>
              <label className="field">
                Date
                <input name="date" type="date" className="search-input" defaultValue={getTodayDateString()} required />
              </label>
            </div>
            <label className="field">
              Note (optional)
              <input name="notes" className="search-input" placeholder="Dinner, share of the rent" />
            </label>
          </DialogForm>
        </Dialog>
      )}
    </>
  );
}
