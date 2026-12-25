'use client';

import { formatDuration, nextPrayer } from '@/features/religious/windows';
import { useMinutesNow } from '@/features/timetable/components/useMinutesNow';
import type { PrayerTimings } from '@/features/timetable/slots';

export default function PrayerCountdown({ timings, initialMinutes }: { timings: PrayerTimings; initialMinutes: number }) {
  const { name, minutes } = nextPrayer(timings, useMinutesNow(initialMinutes));
  return (
    <>
      <p className="until">{name} in</p>
      <p className="countdown display num">{formatDuration(minutes)}</p>
    </>
  );
}
