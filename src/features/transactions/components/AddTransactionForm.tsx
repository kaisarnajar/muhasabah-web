'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { addTransaction } from '@/actions/index';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import TransactionFields, { type TransactionType } from './TransactionFields';

export default function AddTransactionForm({ type }: { type: TransactionType }) {
  const [isOpen, setIsOpen] = useState(false);
  const title = `Add ${type === 'INCOME' ? 'income' : 'expense'}`;
  const close = () => setIsOpen(false);

  return (
    <>
      <button type="button" onClick={() => setIsOpen(true)} className="primary-btn"><Plus size={18} /> {title}</button>
      {isOpen && (
        <Dialog title={title} onClose={close}>
          <DialogForm onSave={addTransaction} onClose={close}><TransactionFields type={type} /></DialogForm>
        </Dialog>
      )}
    </>
  );
}
