'use client';

import { Check } from 'lucide-react';
import { Goal } from '@prisma/client';
import { toggleGoal } from '@/actions/index';

const PRIORITY_LABELS: Record<Goal['priority'], string> = { HIGH: 'High priority', MEDIUM: 'Medium priority', LOW: 'Low priority' };

export function GoalItem({ goal, onClick }: { goal: Goal; onClick: () => void }) {
  const target = goal.targetDate ? new Date(goal.targetDate) : null;
  const isOverdue = target !== null && target < new Date() && !goal.isCompleted;
  const targetText = target?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  return (
    <div className="entry" style={{ alignItems: 'flex-start', padding: '18px 0' }}>
      <button
        type="button"
        onClick={() => toggleGoal(goal.id, goal.isCompleted)}
        className={`habit-checkbox ${goal.isCompleted ? 'checked' : ''}`}
        aria-pressed={goal.isCompleted}
        aria-label={goal.isCompleted ? `Reopen ${goal.title}` : `Mark ${goal.title} as done`}
      >
        <Check size={18} strokeWidth={3} />
      </button>
      <button type="button" className="entry-main" style={{ textAlign: 'left' }} onClick={onClick}>
        <span className="entry-title" style={goal.isCompleted ? { textDecoration: 'line-through', opacity: 0.65 } : undefined}>
          {goal.title}
        </span>
        <span className="entry-sub">
          {goal.isTopGoal && <strong style={{ color: 'var(--c-primary)' }}>Top goal, </strong>}
          {PRIORITY_LABELS[goal.priority]}
          {targetText && (
            <>, <span style={isOverdue ? { color: 'var(--c-error)', fontWeight: 600 } : undefined}>
              {isOverdue ? `was due ${targetText}` : `by ${targetText}`}
            </span></>
          )}
        </span>
        {goal.description && <span className="entry-sub clamp">{goal.description}</span>}
      </button>
      <span className="entry-end num text-on-surface-variant">{goal.progress}%</span>
    </div>
  );
}
