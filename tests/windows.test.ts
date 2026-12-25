import { expect, it } from 'vitest';
import { formatDuration, minutesNow, nextPrayer } from '@/features/religious/windows';

const timings = { Fajr: '05:22 (IST)', Dhuhr: '12:20', Asr: '15:35', Maghrib: '18:01', Isha: '19:17' };

it('finds the next prayer', () => {
  expect(nextPrayer(timings, 16 * 60)).toEqual({ name: 'Maghrib', minutes: 121 });
  expect(nextPrayer(timings, 12 * 60)).toEqual({ name: 'Zuhur', minutes: 20 });
});

it('counts to tomorrow’s Fajr after Isha', () => {
  expect(nextPrayer(timings, 23 * 60)).toEqual({ name: 'Fajr', minutes: 60 + 5 * 60 + 22 });
});

it('writes durations and reads the clock in India', () => {
  expect(formatDuration(105)).toBe('1h 45m');
  expect(formatDuration(7)).toBe('7m');
  expect(minutesNow(new Date('2026-12-25T18:35:00Z'))).toBe(5);
});
