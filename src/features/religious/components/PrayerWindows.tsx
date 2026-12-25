'use client';

import { useId, useOptimistic, useState, useTransition } from 'react';
import { setPrayerStatus } from '@/features/religious/actions';
import { PRAYERS, type PrayerStatus } from '@/features/religious/windows';
import type { PrayerTimings } from '@/features/timetable/slots';
import { formatClockTime } from '@/lib/dateUtils';
import { useToast } from '@/context/ToastContext';

/** The sky seen through each window, from Fajr to Isha. `fill` colours the ground. */
export const SKIES: Record<string, { sky: [string, string]; ground: string }> = {
  Fajr: { sky: ['#2f3f86', '#f3a5a0'], ground: '#29305f' },
  Zuhur: { sky: ['#2f8fd0', '#bfe6f2'], ground: '#2c7d74' },
  Asr: { sky: ['#e08a2c', '#fbdc9a'], ground: '#9b5220' },
  Maghrib: { sky: ['#8a2c5a', '#f47d4a'], ground: '#4b1a3b' },
  Isha: { sky: ['#0f1638', '#3b3f7d'], ground: '#0a0f28' },
};

const W = 100;
const H = 276;

/** A pointed arch, as in the windows of a mosque. */
const arch = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y + h}V${y + w * 0.62}C${x} ${y + w * 0.3} ${x + w * 0.3} ${y + w * 0.18} ${x + w / 2} ${y}` +
  `C${x + w * 0.7} ${y + w * 0.18} ${x + w} ${y + w * 0.3} ${x + w} ${y + w * 0.62}V${y + h}Z`;

const OPENING = arch(8, 12, W - 16, H - 12);

const LATTICE = Array.from({ length: 26 }, (_, i) => {
  const x = (i - 13) * 14;
  return `M${x} 0l${H * 0.6} ${H}M${W - x} 0l${-H * 0.6} ${H}`;
}).join('');

function InTheSky({ prayer }: { prayer: string }) {
  switch (prayer) {
    case 'Fajr': return <circle cx="50" cy="206" r="11" fill="#ffe3c2" />;
    case 'Zuhur': return <circle cx="50" cy="100" r="13" fill="#fff7dc" />;
    case 'Asr': return <circle cx="60" cy="146" r="14" fill="#fff0c0" />;
    case 'Maghrib': return <circle cx="40" cy="222" r="17" fill="#ffd9a0" />;
    default:
      return (
        <g fill="#f4efd8">
          <path d="M62 74a15 15 0 1 0 12 24a12.5 12.5 0 1 1-12-24z" />
          {[[30, 90, 1.6], [42, 132, 1.2], [70, 140, 1.8], [26, 168, 1.3], [58, 182, 1.2], [80, 172, 1.4]].map(([x, y, r]) => (
            <circle key={`${x}`} cx={x} cy={y} r={r} />
          ))}
        </g>
      );
  }
}

function WindowArt({ prayer }: { prayer: string }) {
  const id = useId();
  const { sky, ground } = SKIES[prayer];
  return (
    <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <clipPath id={`${id}c`}><path d={OPENING} /></clipPath>
      </defs>
      <path d={arch(1, 0, W - 2, H)} fill="var(--c-window-frame)" />
      <g clipPath={`url(#${id}c)`}>
        <rect width={W} height={H} fill={`url(#${id}s)`} />
        <InTheSky prayer={prayer} />
        <path d={`M0 ${H - 44}q30 -24 52 -6t50 -8V${H}H0Z`} fill={ground} />
        <g className="window-shutter">
          <rect width={W} height={H} fill="var(--c-shutter)" />
          <path d={LATTICE} stroke="var(--c-lattice)" strokeWidth="1.8" fill="none" />
        </g>
        <rect x="8" width="13" height={H} fill="#2a0f1a" opacity=".16" />
      </g>
      <path className="window-gold" d={OPENING} fill="none" stroke="var(--c-jamaat)" strokeWidth="4" />
    </svg>
  );
}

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

interface PrayerWindowsProps {
  dateStr: string;
  habits: PrayerHabit[];
  timings?: PrayerTimings | null;
}

/**
 * Today's prayers as five windows. A window is shuttered until its prayer is logged, open when it
 * was prayed alone, and open with a gold frame when it was prayed with jama'at.
 */
export default function PrayerWindows({ dateStr, habits, timings }: PrayerWindowsProps) {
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
      <div className="windows">
        {PRAYERS.filter(({ name }) => name in statuses).map(({ name, timing }) => {
          const status = statuses[name];
          const time = timings?.[timing] && formatClockTime(timings[timing].substring(0, 5));
          return (
            <button
              key={name}
              type="button"
              className={`window ${selected === name ? 'selected' : ''}`}
              data-status={status}
              aria-pressed={selected === name}
              aria-label={`${name}${time ? `, ${time}` : ''}, ${CHOICES.find(c => c.status === status)?.label.toLowerCase()}`}
              onClick={() => setSelected(selected === name ? null : name)}
            >
              <WindowArt prayer={name} />
              <span className="name">{name}</span>
              {time && <span className="time">{time.replace(/ [AP]M$/, '')}</span>}
            </button>
          );
        })}
      </div>
      <div className="window-choices" aria-live="polite">
        {selected
          ? CHOICES.map(({ status, label }) => (
              <button
                key={status}
                type="button"
                aria-pressed={statuses[selected] === status}
                onClick={() => choose(selected, status)}
              >
                {label}
              </button>
            ))
          : 'Tap a window to log that prayer'}
      </div>
    </div>
  );
}
