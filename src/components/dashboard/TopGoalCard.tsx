'use client';

import { useState } from 'react';
import { setTopGoalNote, selectExistingTopGoal } from '@/features/goals/actions';
import { useToast } from '@/context/ToastContext';

interface GoalSummary {
  id: number;
  title: string;
  description: string | null;
  category: string;
}

interface TopGoalCardProps {
  topGoal: (GoalSummary & { progress: number }) | null;
  allGoals: GoalSummary[];
}

export default function TopGoalCard({ topGoal, allGoals }: TopGoalCardProps) {
  const { showToast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [goalId, setGoalId] = useState(0);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  const fill = (goal: GoalSummary | null | undefined) => {
    setGoalId(goal?.id ?? 0);
    setTitle(goal?.title ?? '');
    setDescription(goal?.description ?? '');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const picked = allGoals.find(goal => goal.id === goalId);
      if (picked && picked.title === title && (picked.description ?? '') === description) {
        await selectExistingTopGoal(goalId);
      } else {
        await setTopGoalNote(title.trim(), description.trim() || null, goalId || undefined);
      }
      showToast('Top goal saved', 'success');
      setIsEditing(false);
    } catch {
      showToast('The top goal was not saved. Try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <h2>Top goal</h2>
        <button
          type="button"
          className="text-btn"
          onClick={() => {
            fill(topGoal);
            setIsEditing(!isEditing);
          }}
        >
          {isEditing ? 'Cancel' : topGoal ? 'Change' : 'Set one'}
        </button>
      </div>

      {isEditing ? (
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {allGoals.length > 0 && (
            <select
              className="search-input"
              aria-label="Pick a goal"
              value={goalId}
              onChange={e => fill(allGoals.find(goal => goal.id === Number(e.target.value)))}
            >
              <option value={0}>A new goal</option>
              {allGoals.map(goal => <option key={goal.id} value={goal.id}>{goal.title}</option>)}
            </select>
          )}
          <input
            className="search-input"
            aria-label="Title"
            placeholder="What matters most now?"
            value={title}
            onChange={e => setTitle(e.target.value)}
            required
          />
          <textarea
            className="search-input"
            aria-label="Details"
            placeholder="Details (optional)"
            rows={3}
            value={description}
            onChange={e => setDescription(e.target.value)}
            style={{ resize: 'vertical' }}
          />
          <button type="submit" className="primary-btn" disabled={isSaving || !title.trim()} style={{ alignSelf: 'start' }}>
            {isSaving ? 'Saving…' : 'Save'}
          </button>
        </form>
      ) : topGoal ? (
        <>
          <p style={{ fontSize: '20px', fontWeight: 600, lineHeight: 1.3 }}>{topGoal.title}</p>
          {topGoal.description && (
            <p className="text-on-surface-variant" style={{ marginTop: '4px', lineHeight: 1.5, whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>
              {topGoal.description}
            </p>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginTop: '18px' }}>
            <div className="meter" style={{ flex: 1 }}><i style={{ width: `${topGoal.progress}%` }} /></div>
            <span className="num" style={{ fontWeight: 600 }}>{topGoal.progress}%</span>
          </div>
        </>
      ) : (
        <p className="text-on-surface-variant">Pick the one goal you want to see every day.</p>
      )}
    </section>
  );
}
