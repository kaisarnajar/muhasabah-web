import { formatClockTime } from '@/lib/dateUtils';

export interface TimetableData {
  wakeUpTime: string;
  tillSunrise: string;
  sunriseTillOffice: string;
  officeDeparture: string;
  officeReturn: string;
  gymPreference: string;
  maghribToIsha: string;
  ishaTillSleep: string;
  sleepTime: string;
}

export type PrayerTimings = Record<string, string>;

export interface Slot {
  key: string;
  label: string;
  /** What to show for the time: "6:01 PM", or words such as "After Isha". */
  time: string;
  desc: string;
  startMin: number;
  endMin: number;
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

/** The day as the timetable plans it, with the prayers at their real times when they are known. */
export function buildDaySlots(timetable: TimetableData, prayerTimes?: PrayerTimings | null): Slot[] {
  const gym = timetable.gymPreference;
  const wakeMin = timeToMinutes(timetable.wakeUpTime);
  const leaveMin = timeToMinutes(timetable.officeDeparture);
  const returnMin = timeToMinutes(timetable.officeReturn);
  const sleepMin = timeToMinutes(timetable.sleepTime);

  // Aladhan sometimes answers "05:12 (IST)".
  const prayerMin = (name: string) => (prayerTimes?.[name] ? timeToMinutes(prayerTimes[name].substring(0, 5)) : null);
  const clock = (name: string) => (prayerTimes?.[name] ? formatClockTime(prayerTimes[name].substring(0, 5)) : null);

  const fajrMin = prayerMin('Fajr') ?? wakeMin + 45;
  const sunriseMin = prayerMin('Sunrise') ?? leaveMin - 90;
  const maghribMin = prayerMin('Maghrib') ?? returnMin + 60;
  const ishaMin = prayerMin('Isha') ?? returnMin + 180;
  const sunrise = clock('Sunrise');
  const maghrib = clock('Maghrib');
  const isha = clock('Isha');

  const slots: Slot[] = [];
  const add = (key: string, label: string, time: string, desc: string, startMin: number, endMin: number) =>
    slots.push({ key, label, time, desc, startMin, endMin });

  const wakeTime = formatClockTime(timetable.wakeUpTime);
  const tillSunrise = sunrise ? `Till ${sunrise}` : 'Till sunrise';
  if (fajrMin < wakeMin) {
    add('prayer', 'Fajr', clock('Fajr') ?? 'Dawn', '', fajrMin, Math.min(fajrMin + 30, wakeMin));
    add('wake', 'Wake up', wakeTime, '', wakeMin, wakeMin < sunriseMin ? sunriseMin : wakeMin + 30);
    if (wakeMin < sunriseMin) {
      add('sunrise', 'Before sunrise', tillSunrise, timetable.tillSunrise, Math.max(wakeMin, sunriseMin - 15), sunriseMin);
    }
  } else {
    const afterFajr = Math.min(fajrMin + 30, sunriseMin);
    add('wake', 'Wake up', wakeTime, '', wakeMin, fajrMin);
    add('prayer', 'Fajr', clock('Fajr') ?? 'Dawn', '', fajrMin, afterFajr);
    add('sunrise', 'Before sunrise', tillSunrise, timetable.tillSunrise, afterFajr, sunriseMin);
  }

  if (gym === 'AFTER_FAJR') add('gym', 'Gym', sunrise ?? 'At sunrise', '', sunriseMin, sunriseMin + 60);
  add(
    'routine',
    'Morning',
    `Till ${formatClockTime(timetable.officeDeparture)}`,
    timetable.sunriseTillOffice,
    gym === 'AFTER_FAJR' ? sunriseMin + 60 : sunriseMin,
    gym === 'BEFORE_OFFICE' ? leaveMin - 60 : leaveMin,
  );
  if (gym === 'BEFORE_OFFICE') {
    add('gym', 'Gym', formatClockTime(minutesToTime(Math.max(0, leaveMin - 60))), '', leaveMin - 60, leaveMin);
  }
  add('office', 'Office', formatClockTime(timetable.officeDeparture), '', leaveMin, returnMin);
  const zuhrMin = prayerMin('Dhuhr');
  if (zuhrMin !== null) add('prayer', 'Zuhur', clock('Dhuhr')!, '', zuhrMin, zuhrMin + 20);
  const asrMin = prayerMin('Asr');
  if (asrMin !== null) add('prayer', 'Asr', clock('Asr')!, '', asrMin, asrMin + 20);
  add('home', 'Back home', formatClockTime(timetable.officeReturn), '', returnMin, maghribMin);
  add('prayer', 'Maghrib', maghrib ?? 'Sunset', '', maghribMin, maghribMin + 15);
  if (gym === 'MAGHRIB_TO_ISHA') add('gym', 'Gym', 'After Maghrib', '', maghribMin + 15, maghribMin + 60);
  add(
    'evening',
    'Evening',
    isha ? `Till ${isha}` : 'Till Isha',
    timetable.maghribToIsha,
    gym === 'MAGHRIB_TO_ISHA' ? maghribMin + 60 : maghribMin + 15,
    ishaMin,
  );
  add('prayer', 'Isha', isha ?? 'Night', '', ishaMin, ishaMin + 20);
  if (gym === 'AFTER_ISHA') add('gym', 'Gym', 'After Isha', '', ishaMin + 20, Math.min(ishaMin + 80, sleepMin));
  add(
    'night',
    'Night',
    `Till ${formatClockTime(timetable.sleepTime)}`,
    timetable.ishaTillSleep,
    gym === 'AFTER_ISHA' ? Math.min(ishaMin + 80, sleepMin) : ishaMin + 20,
    sleepMin,
  );
  if (prayerTimes) {
    const end = ishaEndMinutes(prayerMin('Sunset') ?? maghribMin, fajrMin);
    add('isha-end', 'Isha time ends', formatClockTime(minutesToTime(end)), '', end - 10, end + 10);
  }
  add('sleep', 'Sleep', formatClockTime(timetable.sleepTime), '', sleepMin, sleepMin + 30);

  // A time after midnight still belongs to this evening.
  const order = (slot: Slot) => (slot.startMin < Math.min(fajrMin, wakeMin) ? slot.startMin + 1440 : slot.startMin);
  return slots.sort((a, b) => order(a) - order(b));
}

/** The slots still ahead of the given minute of the day. */
export function nextSlots(slots: Slot[], nowMin: number, count: number): Slot[] {
  const ahead = slots.findIndex(slot => slot.startMin > nowMin);
  return ahead === -1 ? [] : slots.slice(ahead).slice(0, count);
}
