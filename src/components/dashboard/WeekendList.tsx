'use client';

import { useOptimistic, useTransition } from 'react';
import { Check } from 'lucide-react';
import { useToast } from '@/context/ToastContext';
import { updateWeekendTaskStatus } from '@/features/tasks/actions';

export interface WeekendItem { id: number; title: string; isDone: boolean }

export default function WeekendList({ items, week }: { items: WeekendItem[]; week: string }) {
  const { showToast } = useToast();
  const [, startTransition] = useTransition();
  const [shown, flip] = useOptimistic(items, (list, id: number) => list.map(item => (item.id === id ? { ...item, isDone: !item.isDone } : item)));

  const toggle = (item: WeekendItem) => startTransition(async () => {
    flip(item.id);
    try {
      await updateWeekendTaskStatus(item.id, item.isDone ? 'UNMARKED' : 'DONE', week);
    } catch {
      showToast('That was not saved. Try again.', 'error');
    }
  });

  return shown.map(item => (
    <button key={item.id} type="button" className="entry tick" aria-pressed={item.isDone} onClick={() => toggle(item)}>
      <span className={`habit-checkbox ${item.isDone ? 'checked' : ''}`}><Check size={18} strokeWidth={3} /></span>
      <span className="entry-main entry-title">{item.title}</span>
    </button>
  ));
}
