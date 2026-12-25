'use client';

import { useState } from 'react';
import type { Workout } from '@/features/fitness/workout';
import { getTodayDateString } from '@/lib/dateUtils';

export const MUSCLE_GROUPS = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core', 'Full Body', 'Other'];
export const SPORTS = ['Cricket', 'Badminton', 'Football', 'Basketball', 'Tennis', 'Table Tennis', 'Volleyball', 'Squash'];
const WORKOUTS = ['Gym', 'Running', 'Swimming', 'Cycling', 'Walking', 'Yoga'];

const optionsOf = (values: string[]) => values.map(value => <option key={value} value={value}>{value}</option>);

/** The fields of a workout; the gym ones only show for the gym. */
export default function FitnessFields({ log }: { log?: Workout }) {
  const [activity, setActivity] = useState(log?.activity ?? 'Gym');
  const count = (name: 'exercisesCount' | 'setsCount' | 'repsCount', label: string) => (
    <label className="field">
      {label}
      <input name={name} type="number" min="0" className="search-input num" defaultValue={log?.[name] ?? ''} />
    </label>
  );

  return (
    <>
      <label className="field">
        Activity
        <select name="activity" className="search-input" value={activity} onChange={e => setActivity(e.target.value)}>
          <optgroup label="Workouts">{optionsOf(WORKOUTS)}</optgroup>
          <optgroup label="Sports">{optionsOf(SPORTS)}</optgroup>
          <option value="Other">Other</option>
        </select>
      </label>
      <div className="pair">
        <label className="field">
          Minutes
          <input name="duration" type="number" min="1" className="search-input num" defaultValue={log?.duration ?? 30} required />
        </label>
        <label className="field">
          Date
          <input name="date" type="date" className="search-input" defaultValue={log ? new Date(log.date).toISOString().slice(0, 10) : getTodayDateString()} required />
        </label>
      </div>
      {activity === 'Gym' ? (
        <>
          <label className="field">
            Muscles
            <select name="muscleGroup" className="search-input" defaultValue={log?.muscleGroup || 'Chest'}>{optionsOf(MUSCLE_GROUPS)}</select>
          </label>
          <div className="pair" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
            {count('exercisesCount', 'Exercises')}
            {count('setsCount', 'Sets')}
            {count('repsCount', 'Reps')}
          </div>
        </>
      ) : (
        <label className="field">
          Distance in km (optional)
          <input name="distance" type="number" step="0.01" min="0" className="search-input num" defaultValue={log?.distance ?? ''} />
        </label>
      )}
      <label className="field">
        Notes (optional)
        <textarea name="notes" className="search-input" defaultValue={log?.notes ?? ''} />
      </label>
    </>
  );
}
