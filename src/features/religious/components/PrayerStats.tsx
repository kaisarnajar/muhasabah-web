'use client';

import type { StatsDetail } from '@/features/religious/stats';

const PRAYERS = ['Fajr', 'Zuhur', 'Asr', 'Maghrib', 'Isha', 'Tahajjud'];

interface PrayerStatsProps {
  stats: Record<string, { completed: number; jamaat: number; total: number }>;
  onOpen: (detail: StatsDetail) => void;
}

/** How often each prayer was prayed, with jama'at in the full colour and alone in the soft one. */
export default function PrayerStats({ stats, onOpen }: PrayerStatsProps) {
  return PRAYERS.map(prayer => {
    const { completed, jamaat, total } = stats[prayer] ?? { completed: 0, jamaat: 0, total: 0 };
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    const share = (days: number) => `${total > 0 ? (days / total) * 100 : 0}%`;
    return (
      <button
        key={prayer}
        type="button"
        className="prayer-rate"
        onClick={() => onOpen({ type: 'prayer', title: prayer, prayerName: prayer })}
      >
        <span className="display">{prayer}</span>
        <span className="meter split"><i style={{ width: share(jamaat) }} /><i className="soft" style={{ width: share(completed - jamaat) }} /></span>
        <span className="num">{rate}%</span>
        <span className="facts num">
          {completed} of {total} days{prayer !== 'Tahajjud' && `, ${jamaat} with jama'at`}
        </span>
      </button>
    );
  });
}
