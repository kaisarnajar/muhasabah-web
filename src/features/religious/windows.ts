import type { PrayerTimings } from '@/features/timetable/slots';
import { timeToMinutes } from '@/features/timetable/slots';

export type PrayerStatus = 'NONE' | 'INDIVIDUAL' | 'JAMAAT';

/** The five prayers as the app names them, and as the prayer time service does. */
export const PRAYERS = [
  { name: 'Fajr', timing: 'Fajr' },
  { name: 'Zuhur', timing: 'Dhuhr' },
  { name: 'Asr', timing: 'Asr' },
  { name: 'Maghrib', timing: 'Maghrib' },
  { name: 'Isha', timing: 'Isha' },
] as const;

/** The next prayer and the minutes until it. After Isha that is tomorrow's Fajr, taken as today's time. */
export function nextPrayer(timings: PrayerTimings, nowMin: number): { name: string; minutes: number } {
  for (const { name, timing } of PRAYERS) {
    const at = timeToMinutes(timings[timing].substring(0, 5));
    if (at > nowMin) return { name, minutes: at - nowMin };
  }
  return { name: 'Fajr', minutes: 1440 - nowMin + timeToMinutes(timings.Fajr.substring(0, 5)) };
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  return h ? `${h}h ${minutes % 60}m` : `${minutes}m`;
}

/** Minutes since midnight in India, where the days of this app are counted. */
export function minutesNow(now: Date = new Date()): number {
  const [h, m] = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).format(now).split(':').map(Number);
  return h * 60 + m;
}
