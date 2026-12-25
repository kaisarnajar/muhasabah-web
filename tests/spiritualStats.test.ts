import { describe, expect, it } from 'vitest';
import { daysInRange, formatQuranMemorization, loggedTexts, prayerDays, prayerStats } from '@/features/religious/stats';
import { getPeriodRange } from '@/lib/period';

const now = new Date('2026-03-04T10:00:00Z');
const log = (name: string, isCompleted: boolean, prayedWithJamaat = false) => ({ id: 1, name, isCompleted, prayedWithJamaat });
const record = (day: string, habits: ReturnType<typeof log>[], otherActivities: string | null = null) => ({
  date: new Date(`${day}T00:00:00Z`), completedCount: 0, totalCount: 0,
  quranMemorization: null, otherActivities, shortcomings: null, habits,
});
const history = [
  record('2026-02-28', [log('Fajr', true, true)]),
  record('2026-03-02', [log('Fajr', true, true)], ' Helped a neighbour '),
  record('2026-03-03', []),
  // Out of date: today must come from the live data.
  record('2026-03-04', [log('Fajr', false)]),
];
const today = { habits: [log('Fajr', true)], quranMemorization: null, otherActivities: 'Charity', shortcomings: ' ' };
const range = getPeriodRange('month', '', '', now);
const days = daysInRange(history, today, '2026-03-04', range, now);

describe('spiritual statistics', () => {
  it('counts prayers in the range, with today from the live data', () => {
    const stats = prayerStats(days, range, now);
    expect(stats.Fajr).toEqual({ completed: 2, jamaat: 1, total: 4 });
    expect(stats.Isha).toEqual({ completed: 0, jamaat: 0, total: 4 });
  });

  it('lists a past day without a record as missed, but leaves today out', () => {
    expect(prayerDays(days, 'Fajr').map(d => d.isCompleted)).toEqual([true, false, true]);
    expect(prayerDays(days, 'Tahajjud')).toHaveLength(2);
  });

  it('lists the texts, newest first and without blanks', () => {
    expect(loggedTexts(days, 'otherActivities').map(d => d.text)).toEqual(['Charity', 'Helped a neighbour']);
    expect(loggedTexts(days, 'shortcomings')).toEqual([]);
  });

  it('formats memorisation and keeps free text', () => {
    expect(formatQuranMemorization('{"surahNumber":1,"fromVerse":1,"toVerse":7}')).toMatch(/^Surah .+ \(1\), Verses 1 - 7$/);
    expect(formatQuranMemorization('Page 5')).toBe('Page 5');
    expect(formatQuranMemorization(null)).toBe('');
  });
});
