import { describe, expect, it } from 'vitest';
import { buildDaySlots, ishaEndMinutes, nextSlots } from '@/features/timetable/slots';

const timetable = {
  wakeUpTime: '05:00', tillSunrise: 'Quran', sunriseTillOffice: 'Read', officeDeparture: '09:00',
  officeReturn: '17:30', gymPreference: 'AFTER_ISHA', maghribToIsha: 'Family', ishaTillSleep: 'Review', sleepTime: '22:30',
};
const times = {
  Fajr: '05:22 (IST)', Sunrise: '06:50', Dhuhr: '12:20', Asr: '15:35', Sunset: '18:01', Maghrib: '18:01', Isha: '19:17',
};

describe('buildDaySlots', () => {
  it('puts the day in order, with the prayers at their times', () => {
    expect(buildDaySlots(timetable, times).map(s => s.label)).toEqual([
      'Wake up', 'Fajr', 'Before sunrise', 'Morning', 'Office', 'Zuhur', 'Asr', 'Back home', 'Maghrib',
      'Evening', 'Isha', 'Gym', 'Night', 'Sleep', 'Isha time ends',
    ]);
  });

  it('still plans the day when prayer times are unknown', () => {
    const labels = buildDaySlots(timetable, null).map(s => s.label);
    expect(labels).toContain('Maghrib');
    expect(labels).not.toContain('Zuhur');
    expect(labels).not.toContain('Isha time ends');
  });

  it('keeps a bedtime after midnight at the end of the day', () => {
    const slots = buildDaySlots({ ...timetable, sleepTime: '00:30' }, times);
    expect(slots.at(-1)?.label).toBe('Sleep');
  });
});

describe('nextSlots', () => {
  it('lists what comes after now', () => {
    const slots = buildDaySlots(timetable, times);
    expect(nextSlots(slots, 16 * 60, 3).map(s => s.label)).toEqual(['Back home', 'Maghrib', 'Evening']);
  });
});

it('ends Isha halfway through the night', () => {
  expect(ishaEndMinutes(18 * 60, 6 * 60)).toBe(0);
});
