import { describe, expect, it } from 'vitest';
import { buildDaySlots, ishaEndMinutes } from '@/features/timetable/slots';

const times = {
  Fajr: '05:22 (IST)', Sunrise: '06:50', Dhuhr: '12:20', Asr: '15:35', Sunset: '18:01', Maghrib: '18:01', Isha: '19:17',
};
const labels = (timings: Record<string, string> | null) => buildDaySlots(timings).map(slot => slot.label);

describe('buildDaySlots', () => {
  it('puts the day in order, with the prayers at their times', () => {
    expect(buildDaySlots(times).map(({ time, label, desc }) => [time, label, desc].filter(Boolean).join(', '))).toEqual([
      '5:00 AM, Wake up', '5:22 AM, Fajr', 'Till 6:50 AM, Before sunrise, Dua + Adhkar + Fajr Prayer',
      'Till 9:30 AM, Morning, AI Engineering + Breakfast', '9:30 AM, Get ready', '10:15 AM, Leave for office',
      '12:20 PM, Zuhur', '3:35 PM, Asr', '6:01 PM, Maghrib', 'Till 7:17 PM, Evening, Back home and rest',
      '7:17 PM, Isha', 'After Isha, Dinner', '10 – 10:30 PM, Sleep', '11:41 PM, Isha time ends',
    ]);
  });

  it('still plans the day when prayer times are unknown', () => {
    expect(labels(null)).toContain('Maghrib');
    expect(labels(null)).not.toContain('Zuhur');
    expect(labels(null)).not.toContain('Isha time ends');
  });

  it('begins with Fajr in summer, and ends after midnight', () => {
    const slots = buildDaySlots({ ...times, Fajr: '04:35', Sunrise: '05:53', Sunset: '20:00', Maghrib: '20:00', Isha: '21:30' });
    expect(slots.slice(0, 3).map(slot => slot.label)).toEqual(['Fajr', 'Wake up', 'Before sunrise']);
    expect(slots.at(-1)).toMatchObject({ label: 'Isha time ends', time: '12:17 AM', startMin: 1457 });
  });
});

it('ends Isha halfway through the night', () => {
  expect(ishaEndMinutes(18 * 60, 6 * 60)).toBe(0);
});
