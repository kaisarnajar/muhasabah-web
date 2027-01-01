'use client';

import { useOptimistic, useState, useTransition } from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { setPrayerStatus } from '@/features/religious/actions';
import { nextPrayer, PRAYERS, type PrayerStatus } from '@/features/religious/prayers';
import { useMinutesNow } from '@/features/timetable/components/useMinutesNow';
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
  /** Given for today, to mark the prayer that comes next. */
  initialMinutes?: number;
}

/** Today's five prayers; press one to log it. */
export default function PrayerRow({ dateStr, habits, timings, initialMinutes }: PrayerRowProps) {
  const { showToast } = useToast();
  const now = useMinutesNow(initialMinutes ?? 0);
  const next = timings && initialMinutes !== undefined ? nextPrayer(timings, now).name : null;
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
              data-next={name === next && status === 'NONE' ? '' : undefined}
              aria-pressed={selected === name}
              onClick={() => setSelected(selected === name ? null : name)}
            >
              <i className="mark" aria-hidden="true">{status === 'JAMAAT' ? <CheckCheck size={18} strokeWidth={2.5} /> : status === 'INDIVIDUAL' && <Check size={16} strokeWidth={3} />}</i>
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
