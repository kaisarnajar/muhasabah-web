'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import type { GoalCategory } from '@prisma/client';
import { addGoal } from '@/actions/index';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import GoalFields from './GoalFields';

export function AddGoalForm({ category }: { category?: GoalCategory }) {
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <>
      <button type="button" className="primary-btn" onClick={() => setIsOpen(true)}><Plus size={18} /> Add goal</button>
      {isOpen && (
        <Dialog title="Add goal" onClose={close} width={540}>
          <DialogForm onSave={addGoal} onClose={close}><GoalFields category={category} /></DialogForm>
        </Dialog>
      )}
    </>
  );
}
