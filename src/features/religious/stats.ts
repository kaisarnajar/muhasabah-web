import { getLocalDateString } from '@/lib/dateUtils';
import { isInRange, type DateRange } from '@/lib/period';
import { QURAN_SURAHS } from '@/lib/quranData';

interface HabitLog {
  name: string;
  isCompleted: boolean;
  prayedWithJamaat: boolean;
}

export interface HabitStatus extends HabitLog {
  id: number;
}

export interface DayData {
  habits: HabitStatus[];
  quranMemorization: string | null;
  otherActivities: string | null;
  shortcomings: string | null;
}

export interface HistoryRecord {
  date: Date;
  completedCount: number;
  totalCount: number;
  quranMemorization: string | null;
  otherActivities: string | null;
  shortcomings: string | null;
  habits: HabitLog[];
}

export interface DatedText {
  date: Date;
  text: string;
}

export interface PrayerDay {
  date: Date;
  isCompleted: boolean;
  prayedWithJamaat: boolean;
}

export type StatsDetail =
  | { type: 'prayer'; title: string; prayerName: string }
  | { type: 'deeds' | 'shortcomings'; title: string };

const STATS_PRAYERS = ['Fajr', 'Zuhur', 'Asr', 'Maghrib', 'Isha', 'Tahajjud'];
const DAY_MS = 24 * 60 * 60 * 1000;

const newestFirst = (a: { date: Date }, b: { date: Date }) => b.date.getTime() - a.date.getTime();

/** Memorisation is stored as JSON; older entries are free text and are shown as they are. */
export function formatQuranMemorization(value: string | null): string {
  if (!value) return '';
  try {
    const parsed = JSON.parse(value);
    if (parsed && typeof parsed === 'object' && 'surahNumber' in parsed) {
      const surah = QURAN_SURAHS.find(s => s.number === parsed.surahNumber);
      if (surah) {
        return `Surah ${surah.englishName} (${parsed.surahNumber}), Verses ${parsed.fromVerse} - ${parsed.toVerse}`;
      }
    }
  } catch {
    // Free text.
  }
  return value;
}

export interface LoggedDay extends Pick<HistoryRecord, 'date' | 'habits' | 'otherActivities' | 'shortcomings'> {
  isToday?: boolean;
}

/** The logged days inside the range. Today comes from its live data, because the history may lag behind it. */
export function daysInRange(
  history: HistoryRecord[], today: DayData, todayStr: string, range: DateRange, now: Date = new Date(),
): LoggedDay[] {
  const days: LoggedDay[] = history
    .map(record => ({ ...record, date: new Date(record.date) }))
    .filter(({ date }) => isInRange(date, range) && getLocalDateString(date, 'UTC') !== todayStr);
  if (isInRange(now, range)) days.push({ ...today, date: now, isToday: true });
  return days;
}

/** Per prayer: days prayed, days prayed in congregation, and days elapsed in the range. */
export function prayerStats(days: LoggedDay[], range: DateRange, now: Date = new Date()) {
  const start = range.start ?? new Date(now.getFullYear(), now.getMonth(), 1);
  const end = range.end && range.end < now ? range.end : now;
  const total = Math.max(1, Math.floor(Math.max(0, end.getTime() - start.getTime()) / DAY_MS) + 1);

  return Object.fromEntries(STATS_PRAYERS.map(prayer => {
    const completed = days
      .map(day => day.habits.find(h => h.name === prayer))
      .filter(habit => habit?.isCompleted);
    return [prayer, {
      completed: Math.min(completed.length, total),
      jamaat: completed.filter(habit => habit?.prayedWithJamaat).length,
      total,
    }];
  }));
}

/** Every logged day for one prayer, newest first. Without a record of it, a past day counts as missed and today is left out. */
export function prayerDays(days: LoggedDay[], prayer: string): PrayerDay[] {
  return days
    .map(({ date, habits, isToday }) => ({ date, isToday, habit: habits.find(h => h.name === prayer) }))
    .filter(({ isToday, habit }) => habit || !isToday)
    .map(({ date, habit }) => ({
      date,
      isCompleted: habit?.isCompleted ?? false,
      prayedWithJamaat: habit?.prayedWithJamaat ?? false,
    }))
    .sort(newestFirst);
}

export function loggedTexts(days: LoggedDay[], field: 'otherActivities' | 'shortcomings'): DatedText[] {
  return days
    .map(day => ({ date: day.date, text: day[field]?.trim() ?? '' }))
    .filter(({ text }) => text)
    .sort(newestFirst);
}
