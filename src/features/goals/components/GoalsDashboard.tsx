'use client';

import { useState } from 'react';
import { Check, ChevronDown, Edit } from 'lucide-react';
import type { Goal, GoalCategory, GoalPriority } from '@prisma/client';
import { deleteGoal, editGoal, toggleGoal } from '@/actions/index';
import DeleteConfirmButton from '@/components/ui/DeleteConfirmButton';
import Dialog from '@/components/ui/Dialog';
import DialogForm from '@/components/ui/DialogForm';
import Facts from '@/components/ui/Facts';
import Pager from '@/components/ui/Pager';
import { AddGoalForm } from './AddGoalForm';
import GoalFields, { GOAL_CATEGORIES, GOAL_PRIORITIES } from './GoalFields';
import { GoalItem } from './GoalItem';

const PAGE_SIZE = 25;
const WEIGHTS: Record<GoalPriority, number> = { HIGH: 3, MEDIUM: 2, LOW: 1 };

export function GoalsDashboard({ goals }: { goals: Goal[] }) {
  const [category, setCategory] = useState<GoalCategory | 'ALL'>('ALL');
  const [page, setPage] = useState(1);
  const [openId, setOpenId] = useState<number | null>(null);
  const [isEditing, setIsEditing] = useState(false);

  const open = goals.find(goal => goal.id === openId);
  const close = () => { setOpenId(null); setIsEditing(false); };

  const shown = goals
    .filter(goal => category === 'ALL' || goal.category === category)
    .sort((a, b) => WEIGHTS[b.priority] - WEIGHTS[a.priority] || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const totalPages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const activePage = Math.min(page, totalPages);

  return (
    <div>
      <div className="toolbar" style={{ justifyContent: 'space-between' }}>
        <span className="picker">
          <select aria-label="Category" value={category} onChange={e => { setCategory(e.target.value as typeof category); setPage(1); }}>
            <option value="ALL">All goals</option>
            {Object.entries(GOAL_CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <ChevronDown size={18} aria-hidden="true" />
        </span>
        <AddGoalForm category={category === 'ALL' ? undefined : category} />
      </div>

      <div className="entries two">
        {shown.slice((activePage - 1) * PAGE_SIZE, activePage * PAGE_SIZE).map(goal => (
          <GoalItem key={goal.id} goal={goal} onClick={() => setOpenId(goal.id)} />
        ))}
      </div>
      {shown.length === 0 && <p className="empty">No goals here yet.</p>}
      <Pager page={activePage} totalPages={totalPages} onPage={setPage} />

      {open && !isEditing && (
        <Dialog title={open.title} onClose={close} width={540}>
          {open.description && <p className="long-text">{open.description}</p>}
          <div className="meter" style={{ margin: '18px 0 8px' }}><i style={{ width: `${open.progress}%` }} /></div>
          <Facts items={[
            ['Done', `${open.progress}%`],
            ['Category', GOAL_CATEGORIES[open.category]],
            ['Priority', GOAL_PRIORITIES[open.priority].replace(' priority', '')],
            ['By', open.targetDate && new Date(open.targetDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })],
          ]} />
          <div className="dialog-actions">
            <DeleteConfirmButton label="Delete" title="Delete this goal?" action={async () => { await deleteGoal(open.id); close(); }} />
            <button type="button" className="secondary-btn" onClick={() => setIsEditing(true)}><Edit size={18} /> Edit</button>
            <button type="button" className="primary-btn" onClick={() => toggleGoal(open.id, open.isCompleted)}>
              <Check size={18} /> {open.isCompleted ? 'Reopen' : 'Mark as done'}
            </button>
          </div>
        </Dialog>
      )}
      {open && isEditing && (
        <Dialog title="Edit goal" onClose={close} width={540}>
          <DialogForm onSave={data => editGoal(open.id, data)} onClose={close}><GoalFields goal={open} /></DialogForm>
        </Dialog>
      )}
    </div>
  );
}
