import { formatClockTime } from '@/lib/dateUtils';

export type PrayerTimings = Record<string, string>;

export interface Slot {
  key: string;
  label: string;
  /** What to show for the time: "6:01 PM", or words such as "After Isha". */
  time: string;
  desc: string;
  /** Minutes since midnight; what comes after the next midnight is above 1440. */
  startMin: number;
}

export function timeToMinutes(time: string): number {
  if (!time) return 0;
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function minutesToTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** Isha ends halfway between sunset and Fajr. */
export function ishaEndMinutes(sunsetMin: number, fajrMin: number): number {
  const night = (1440 - sunsetMin + fajrMin) % 1440;
  return (sunsetMin + Math.floor(night / 2)) % 1440;
}

const WAKE_UP = '05:00';
const MORNING_ENDS = '09:30';
const LEAVE_FOR_OFFICE = '10:15';
const SLEEP = '22:00';

/** The fixed day, with the prayers at their real times when they are known. */
export function buildDaySlots(prayerTimes?: PrayerTimings | null): Slot[] {
  const wakeMin = timeToMinutes(WAKE_UP);

  // Aladhan sometimes answers "05:12 (IST)".
  const prayerMin = (name: string) => (prayerTimes?.[name] ? timeToMinutes(prayerTimes[name].substring(0, 5)) : null);
  const clock = (name: string) => (prayerTimes?.[name] ? formatClockTime(prayerTimes[name].substring(0, 5)) : null);

  const fajrMin = prayerMin('Fajr') ?? timeToMinutes('05:30');
  const sunriseMin = prayerMin('Sunrise') ?? timeToMinutes('06:30');
  const maghribMin = prayerMin('Maghrib') ?? timeToMinutes('18:15');
  const ishaMin = prayerMin('Isha') ?? timeToMinutes('19:30');
  const sunrise = clock('Sunrise');
  const isha = clock('Isha');

  const slots: Slot[] = [];
  const add = (key: string, label: string, time: string, desc: string, startMin: number) =>
    slots.push({ key, label, time, desc, startMin });

  add('wake', 'Wake up', formatClockTime(WAKE_UP), '', wakeMin);
  add('prayer', 'Fajr', clock('Fajr') ?? 'Dawn', '', fajrMin);
  add(
    'sunrise', 'Before sunrise', sunrise ? `Till ${sunrise}` : 'Till sunrise', 'Dua + Adhkar + Fajr Prayer',
    Math.min(Math.max(fajrMin + 30, wakeMin + 1), sunriseMin),
  );
  add('morning', 'Morning', `Till ${formatClockTime(MORNING_ENDS)}`, 'AI Engineering + Breakfast', sunriseMin);
  add('ready', 'Get ready', formatClockTime(MORNING_ENDS), '', timeToMinutes(MORNING_ENDS));
  add('office', 'Leave for office', formatClockTime(LEAVE_FOR_OFFICE), '', timeToMinutes(LEAVE_FOR_OFFICE));
  const zuhrMin = prayerMin('Dhuhr');
  if (zuhrMin !== null) add('prayer', 'Zuhur', clock('Dhuhr')!, '', zuhrMin);
  const asrMin = prayerMin('Asr');
  if (asrMin !== null) add('prayer', 'Asr', clock('Asr')!, '', asrMin);
  add('prayer', 'Maghrib', clock('Maghrib') ?? 'Sunset', '', maghribMin);
  add('evening', 'Evening', isha ? `Till ${isha}` : 'Till Isha', 'Back home and rest', maghribMin + 15);
  add('prayer', 'Isha', isha ?? 'Night', '', ishaMin);
  add('dinner', 'Dinner', 'After Isha', '', ishaMin + 20);
  add('sleep', 'Sleep', '10 – 10:30 PM', '', timeToMinutes(SLEEP));
  if (prayerTimes) {
    const end = ishaEndMinutes(prayerMin('Sunset') ?? maghribMin, fajrMin);
    add('isha-end', 'Isha time ends', formatClockTime(minutesToTime(end)), '', end < wakeMin ? end + 1440 : end);
  }

  return slots.sort((a, b) => a.startMin - b.startMin);
}
