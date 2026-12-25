'use client';

import { useState } from 'react';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { addSpiritualHabit, deleteSpiritualHabit } from '@/features/religious/actions';
import { isDefaultSpiritualHabit, sortSpiritualHabits } from '@/lib/spiritualHabits';

interface ManageHabitsModalProps {
  onClose: () => void;
  allHabits: Array<{ id: number; name: string }>;
}

export default function ManageHabitsModal({ onClose, allHabits }: ManageHabitsModalProps) {
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAdding(true);
    try {
      await addSpiritualHabit(name.trim());
      setName('');
    } catch (error: unknown) {
      showToast(error instanceof Error ? error.message : 'The habit was not added. Try again.', 'error');
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <Dialog title="Your habits" onClose={onClose}>
      <form onSubmit={handleAdd} className="toolbar" style={{ marginBottom: '12px' }}>
        <span className="grow">
          <input
            aria-label="New habit"
            placeholder="New habit"
            className="search-input"
            style={{ width: '100%' }}
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </span>
        <button type="submit" className="primary-btn" disabled={isAdding || !name.trim()}>Add</button>
      </form>
      {sortSpiritualHabits(allHabits).map(habit => (
        <div key={habit.id} className="entry" style={{ minHeight: '56px', padding: '4px 0' }}>
          <span className="entry-main entry-title">{habit.name}</span>
          {isDefaultSpiritualHabit(habit.name) ? (
            <span className="entry-sub">Always here</span>
          ) : (
            <DeleteConfirmButton
              action={() => deleteSpiritualHabit(habit.id)}
              title={`Delete ${habit.name}?`}
              message="Every day you logged for it will be deleted too."
            />
          )}
        </div>
      ))}
    </Dialog>
  );
}
