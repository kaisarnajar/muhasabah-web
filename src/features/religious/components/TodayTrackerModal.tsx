'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import Dialog from '@/components/ui/Dialog';
import { useToast } from '@/context/ToastContext';
import { saveSpiritualDayData } from '@/features/religious/actions';
import type { DayData, HabitStatus } from '@/features/religious/stats';
import { formatDateForDisplay, getTodayDateString } from '@/lib/dateUtils';
import { PRAYER_HABIT_NAMES } from '@/lib/spiritualHabits';

interface TodayTrackerModalProps {
  onClose: () => void;
  dateStr: string;
  initialTodayData: DayData;
}

const CHOICES = [
  { label: 'Not yet', isCompleted: false, prayedWithJamaat: false },
  { label: 'Alone', isCompleted: true, prayedWithJamaat: false },
  { label: "Jama'at", isCompleted: true, prayedWithJamaat: true },
];

/** The check-in: everything about one day in a single form. */
export default function TodayTrackerModal({ onClose, dateStr, initialTodayData }: TodayTrackerModalProps) {
  const { showToast } = useToast();
  const [habits, setHabits] = useState<HabitStatus[]>(initialTodayData.habits);
  const [otherActivities, setOtherActivities] = useState(initialTodayData.otherActivities || '');
  const [shortcomings, setShortcomings] = useState(initialTodayData.shortcomings || '');
  const [isSaving, setIsSaving] = useState(false);

  const update = (id: number, change: Partial<HabitStatus>) =>
    setHabits(current => current.map(habit => (habit.id === id ? { ...habit, ...change } : habit)));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await saveSpiritualDayData(dateStr, habits, otherActivities, shortcomings);
      showToast('Saved', 'success');
      onClose();
    } catch {
      showToast('The day was not saved. Try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog
      title={dateStr === getTodayDateString() ? 'How was today?' : 'How was that day?'}
      note={formatDateForDisplay(dateStr)}
      onClose={onClose}
      width={560}
    >
      <form onSubmit={handleSave}>
        {habits.map(habit => (PRAYER_HABIT_NAMES.has(habit.name) ? (
          <div key={habit.id} className="entry" style={{ flexWrap: 'wrap', gap: '6px 14px' }}>
            <span className="entry-main display" style={{ fontSize: '21px' }}>{habit.name}</span>
            <span className="segments" role="group" aria-label={habit.name}>
              {CHOICES.map(({ label, ...choice }) => {
                const isChosen = habit.isCompleted === choice.isCompleted
                  && (!choice.isCompleted || habit.prayedWithJamaat === choice.prayedWithJamaat);
                return (
                  <button
                    key={label}
                    type="button"
                    className={isChosen ? 'active' : ''}
                    style={{ padding: '0 14px' }}
                    aria-pressed={isChosen}
                    onClick={() => update(habit.id, choice)}
                  >
                    {label}
                  </button>
                );
              })}
            </span>
          </div>
        ) : (
          <button
            key={habit.id}
            type="button"
            className="entry"
            aria-pressed={habit.isCompleted}
            onClick={() => update(habit.id, { isCompleted: !habit.isCompleted })}
          >
            <span className="entry-main display" style={{ fontSize: '21px' }}>{habit.name}</span>
            <span className={`habit-checkbox ${habit.isCompleted ? 'checked' : ''}`}><Check size={18} strokeWidth={3} /></span>
          </button>
        )))}

        <div className="form" style={{ marginTop: '24px' }}>
          <label className="field">
            Good deeds
            <textarea
              className="search-input"
              placeholder="A lecture, sadaqah, helping someone"
              value={otherActivities}
              onChange={e => setOtherActivities(e.target.value)}
            />
          </label>
          <label className="field">
            Shortcomings
            <textarea
              className="search-input"
              placeholder="What you want to do better"
              value={shortcomings}
              onChange={e => setShortcomings(e.target.value)}
            />
          </label>
        </div>
        <div className="dialog-actions">
          <button type="submit" className="primary-btn" disabled={isSaving}>{isSaving ? 'Saving…' : 'Save'}</button>
        </div>
      </form>
    </Dialog>
  );
}
