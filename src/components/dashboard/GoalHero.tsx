'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Goal } from '@prisma/client';
import Dialog from '@/components/ui/Dialog';
import GoalTree from '@/components/ui/GoalTree';
import { useToast } from '@/context/ToastContext';
import { selectExistingTopGoal, setTopGoalNote, updateGoalProgress } from '@/features/goals/actions';

const DAY_MS = 86_400_000;
const day = (date: Date | string) => new Date(date).toISOString().split('T')[0];
/** The number and the words beside it: 184 "days left", 3 "days over", or "Today is the day". */
function timeLeft(days: number): [string, string] {
  if (days === 0) return ['Today', 'is the day'];
  const unit = Math.abs(days) === 1 ? 'day' : 'days';
  return [String(Math.abs(days)), `${unit} ${days > 0 ? 'left' : 'over'}`];
}

function ChangeGoal({ goal, goals, onClose }: { goal: Goal | null; goals: Goal[]; onClose: () => void }) {
  const { showToast } = useToast();
  const [picked, setPicked] = useState<Goal | null>(goal);
  const [isSaving, setIsSaving] = useState(false);

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const title = String(data.get('title')).trim();
    const description = String(data.get('description')).trim();
    setIsSaving(true);
    try {
      if (picked && picked.title === title && (picked.description ?? '') === description) await selectExistingTopGoal(picked.id);
      else await setTopGoalNote(title, description || null, picked?.id);
      onClose();
    } catch {
      showToast('The top goal was not saved. Try again.', 'error');
      setIsSaving(false);
    }
  };

  return (
    <Dialog title="Your top goal" note="The one you want to see every day." onClose={onClose}>
      <form className="form" onSubmit={save}>
        {goals.length > 0 && (
          <label className="field">
            Goal
            <select className="search-input" value={picked?.id ?? 0} onChange={e => setPicked(goals.find(g => g.id === Number(e.target.value)) ?? null)}>
              <option value={0}>A new goal</option>
              {goals.map(g => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
          </label>
        )}
        <label className="field">
          Title
          <input key={picked?.id ?? 0} name="title" className="search-input" defaultValue={picked?.title} required />
        </label>
        <label className="field">
          Details
          <textarea key={picked?.id ?? 0} name="description" className="search-input" defaultValue={picked?.description ?? ''} />
        </label>
        <div className="dialog-actions"><button type="submit" className="primary-btn" disabled={isSaving}>Save</button></div>
      </form>
    </Dialog>
  );
}

/** The home page's opening: the top goal and a picture of how far it has come. */
export default function GoalHero({ goal, goals, today, dateText, hijri }: { goal: Goal | null; goals: Goal[]; today: string; dateText: string; hijri: string }) {
  const { showToast } = useToast();
  const [draft, setDraft] = useState<number | null>(null);
  const [isChanging, setIsChanging] = useState(false);

  const progress = draft ?? goal?.progress ?? 0;
  const left = goal?.targetDate && !goal.isCompleted
    ? timeLeft(Math.round((Date.parse(day(goal.targetDate)) - Date.parse(today)) / DAY_MS))
    : null;

  const save = async () => {
    if (!goal || draft === null) return;
    try {
      await updateGoalProgress(goal.id, draft);
      setDraft(null);
    } catch {
      showToast('Your progress was not saved. Try again.', 'error');
    }
  };

  return (
    <section className="hero">
      <div className="hero-inner">
        <div>
          <p className="hero-date">{dateText}, <Link href="/timetable">{hijri}</Link></p>
          <h1>{goal?.title ?? 'What are you working towards?'}</h1>
          {goal?.description && <p className="hero-note">{goal.description}</p>}
          {!goal && <p className="hero-note">Pick one goal to see here every day.</p>}
          {goal && (
            <div className="hero-figures">
              <p><strong className="num">{progress}%</strong> <span>done</span></p>
              {left && <p><strong className="num">{left[0]}</strong> <span>{left[1]}</span></p>}
            </div>
          )}
          <div className="hero-actions">
            {draft !== null ? (
              <>
                <input type="range" min={0} max={100} value={draft} onChange={e => setDraft(Number(e.target.value))} aria-label="How much is done, in percent" />
                <button type="button" className="primary-btn" onClick={save}>Save</button>
                <button type="button" className="text-btn" onClick={() => setDraft(null)}>Cancel</button>
              </>
            ) : goal ? (
              <>
                <button type="button" className="primary-btn" onClick={() => setDraft(goal.progress)}>Update progress</button>
                <button type="button" className="text-btn" onClick={() => setIsChanging(true)}>Change goal</button>
              </>
            ) : (
              <button type="button" className="primary-btn" onClick={() => setIsChanging(true)}>Choose a goal</button>
            )}
          </div>
        </div>
        <GoalTree progress={progress} label={`${progress}% done`} />
      </div>
      {isChanging && <ChangeGoal goal={goal} goals={goals} onClose={() => setIsChanging(false)} />}
    </section>
  );
}
