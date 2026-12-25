'use client';

import { useState } from 'react';
import { Edit } from 'lucide-react';
import { deleteTransaction, updateTransaction } from '@/actions/index';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import Facts from '@/components/ui/Facts';
import { formatMoney } from '@/lib/money';
import TransactionFields, { type TransactionType } from './TransactionFields';

interface Transaction {
  id: number;
  amount: number | string | { toString(): string };
  description: string;
  category: string;
  type: TransactionType;
  date: Date | string;
}

const signed = (t: Transaction) => `${t.type === 'INCOME' ? '+' : '−'}${formatMoney(t.amount)}`;
const colorOf = (t: Transaction) => (t.type === 'INCOME' ? 'var(--c-primary)' : undefined);

export default function TransactionGrid({ transactions }: { transactions: Transaction[] }) {
  const [openId, setOpenId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const open = transactions.find(t => t.id === openId);
  const close = () => { setOpenId(null); setIsEditing(false); };

  return (
    <>
      <div className="entries">
        {transactions.map(t => (
          <button key={t.id} type="button" className="entry" onClick={() => setOpenId(t.id)}>
            <span className="entry-main">
              <span className="entry-title">{t.description}</span>
              <span className="entry-sub">
                {t.category}, {new Date(t.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </span>
            <span className="entry-end" style={{ color: colorOf(t) }}>{signed(t)}</span>
          </button>
        ))}
        {transactions.length === 0 && <p className="empty">No transactions here yet.</p>}
      </div>

      {open && !isEditing && (
        <Dialog title={open.description} onClose={close}>
          <p className="display num" style={{ fontSize: '40px', color: colorOf(open) }}>{signed(open)}</p>
          <Facts items={[
            ['Category', open.category],
            ['Date', new Date(open.date).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })],
          ]} />
          <div className="dialog-actions">
            <DeleteConfirmButton label="Delete" title="Delete this transaction?" action={async () => { await deleteTransaction(open.id); close(); }} />
            <button type="button" className="secondary-btn" onClick={() => setIsEditing(true)}><Edit size={18} /> Edit</button>
          </div>
        </Dialog>
      )}
      {open && isEditing && (
        <Dialog title="Edit transaction" onClose={close}>
          <DialogForm onSave={data => updateTransaction(open.id, data)} onClose={close}>
            <TransactionFields
              type={open.type}
              saved={{
                amount: Math.abs(Number(open.amount)),
                description: open.description,
                category: open.category,
                date: new Date(open.date).toISOString().slice(0, 10),
              }}
            />
          </DialogForm>
        </Dialog>
      )}
    </>
  );
}
