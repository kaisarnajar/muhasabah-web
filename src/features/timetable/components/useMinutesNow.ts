'use client';

import { useEffect, useState } from 'react';
import { minutesNow } from '@/features/religious/windows';

/** The minute of the day, kept current while the page is open. */
export function useMinutesNow(initial: number): number {
  const [minutes, setMinutes] = useState(initial);
  useEffect(() => {
    const update = () => setMinutes(minutesNow());
    update();
    const timer = setInterval(update, 15_000);
    return () => clearInterval(timer);
  }, []);
  return minutes;
}
