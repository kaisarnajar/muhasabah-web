import type { Goal, GoalCategory } from '@prisma/client';

export const GOAL_CATEGORIES: Record<GoalCategory, string> = {
  RELIGIOUS: 'Religious', CAREER: 'Career', FINANCES: 'Finances', HEALTH: 'Health and fitness', PERSONAL: 'Personal',
};
export const GOAL_PRIORITIES: Record<Goal['priority'], string> = {
  HIGH: 'High priority', MEDIUM: 'Medium priority', LOW: 'Low priority',
};

/** The fields of a new goal, or of the one being edited. */
export default function GoalFields({ goal, category }: { goal?: Goal; category?: GoalCategory }) {
  return (
    <>
      <label className="field">
        Goal
        <input name="title" className="search-input" defaultValue={goal?.title} placeholder="Read the whole Quran" required autoFocus={!goal} />
      </label>
      <div className="pair">
        <label className="field">
          Category
          <select name="category" className="search-input" defaultValue={goal?.category ?? category ?? 'RELIGIOUS'}>
            {Object.entries(GOAL_CATEGORIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
        <label className="field">
          Priority
          <select name="priority" className="search-input" defaultValue={goal?.priority ?? 'MEDIUM'}>
            {Object.entries(GOAL_PRIORITIES).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>
      <div className="pair">
        <label className="field">
          By when (optional)
          <input name="targetDate" type="date" className="search-input" defaultValue={goal?.targetDate ? new Date(goal.targetDate).toISOString().slice(0, 10) : ''} />
        </label>
        {goal && (
          <label className="field">
            Done, in %
            <input name="progress" type="number" min="0" max="100" className="search-input num" defaultValue={goal.progress} />
          </label>
        )}
      </div>
      <label className="field">
        Details (optional)
        <textarea name="description" className="search-input" defaultValue={goal?.description ?? ''} />
      </label>
    </>
  );
}
