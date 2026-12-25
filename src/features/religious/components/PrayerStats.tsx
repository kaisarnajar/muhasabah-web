'use client';

import type { StatsDetail } from '@/features/religious/stats';
import { SKIES } from './PrayerWindows';

const PRAYERS = ['Fajr', 'Zuhur', 'Asr', 'Maghrib', 'Isha', 'Tahajjud'];

interface PrayerStatsProps {
  stats: Record<string, { completed: number; jamaat: number; total: number }>;
  onOpen: (detail: StatsDetail) => void;
}

/** How often each prayer was prayed, as a bar in the colours of its own sky. */
export default function PrayerStats({ stats, onOpen }: PrayerStatsProps) {
  return PRAYERS.map(prayer => {
    const { completed, jamaat, total } = stats[prayer] ?? { completed: 0, jamaat: 0, total: 0 };
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const [from, to] = (SKIES[prayer] ?? SKIES.Isha).sky;
    return (
      <button
        key={prayer}
        type="button"
        className="prayer-rate"
        onClick={() => onOpen({ type: 'prayer', title: `${prayer} Completion Details`, prayerName: prayer })}
      >
        <span className="display">{prayer}</span>
        <span className="meter"><i style={{ width: `${rate}%`, background: `linear-gradient(90deg, ${from}, ${to})` }} /></span>
        <span className="num">{rate}%</span>
        <span className="facts num">
          {completed} of {total} days{prayer !== 'Tahajjud' && `, ${jamaat} with jama'at`}
        </span>
      </button>
    );
  });
}
