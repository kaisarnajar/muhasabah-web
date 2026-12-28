'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { Check } from 'lucide-react';
import { setPrayerStatus } from '@/features/religious/actions';
import { PRAYERS, type PrayerStatus } from '@/features/religious/prayers';
import type { PrayerTimings } from '@/features/timetable/slots';
import { formatClockTime } from '@/lib/dateUtils';
import { useToast } from '@/context/ToastContext';

const CHOICES: Array<{ status: PrayerStatus; label: string }> = [
  { status: 'NONE', label: 'Not yet' },
  { status: 'INDIVIDUAL', label: 'Prayed alone' },
  { status: 'JAMAAT', label: "With jama'at" },
];

export interface PrayerHabit {
  id: number;
  name: string;
  isCompleted: boolean;
  prayedWithJamaat: boolean;
}

const statusOf = (habit: PrayerHabit): PrayerStatus =>
  !habit.isCompleted ? 'NONE' : habit.prayedWithJamaat ? 'JAMAAT' : 'INDIVIDUAL';

interface PrayerRowProps {
  dateStr: string;
  habits: PrayerHabit[];
  timings?: PrayerTimings | null;
}

/** Today's five prayers; press one to log it. */
export default function PrayerRow({ dateStr, habits, timings }: PrayerRowProps) {
  const { showToast } = useToast();
  const [selected, setSelected] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [statuses, setOptimistic] = useOptimistic(
    Object.fromEntries(habits.map(habit => [habit.name, statusOf(habit)])) as Record<string, PrayerStatus>,
    (current, change: { name: string; status: PrayerStatus }) => ({ ...current, [change.name]: change.status }),
  );

  const choose = (name: string, status: PrayerStatus) => {
    const habit = habits.find(h => h.name === name);
    if (!habit) return;
    startTransition(async () => {
      setOptimistic({ name, status });
      try {
        await setPrayerStatus(dateStr, habit.id, status);
      } catch {
        showToast(`${name} was not saved. Check your connection and try again.`, 'error');
      }
    });
  };

  return (
    <div>
      <div className="prayers">
        {PRAYERS.filter(({ name }) => name in statuses).map(({ name, timing }) => {
          const status = statuses[name];
          const time = timings?.[timing] && formatClockTime(timings[timing].substring(0, 5)).replace(/ [AP]M$/, '');
          const label = CHOICES.find(c => c.status === status)?.label;
          return (
            <button
              key={name}
              type="button"
              className="prayer-tile"
              data-status={status}
              aria-pressed={selected === name}
              onClick={() => setSelected(selected === name ? null : name)}
            >
              <i className="mark" aria-hidden="true">{status !== 'NONE' && <Check size={16} strokeWidth={3} />}</i>
              <span className="name">{name}</span>
              {time && <span className="time num">{time}</span>}
              <span className="say">{label}</span>
            </button>
          );
        })}
      </div>
      {selected && (
        <div className="prayer-choices" role="group" aria-label={`Log ${selected}`}>
          <strong>{selected}</strong>
          {CHOICES.map(({ status, label }) => (
            <button key={status} type="button" aria-pressed={statuses[selected] === status} onClick={() => choose(selected, status)}>
              {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
