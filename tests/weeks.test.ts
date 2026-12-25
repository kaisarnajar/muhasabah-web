import { describe, expect, it } from 'vitest';
import { daysAgo, mondayOf, weekLabel } from '@/features/tasks/weeks';

describe('weeks', () => {
  it('finds the Monday for every day of a week', () => {
    expect(mondayOf(new Date(2026, 11, 21))).toBe('2026-12-21');
    expect(mondayOf(new Date(2026, 11, 25, 23, 59))).toBe('2026-12-21');
    expect(mondayOf(new Date(2026, 11, 27))).toBe('2026-12-21');
    expect(mondayOf(new Date(2027, 0, 1))).toBe('2026-12-28');
  });

  it('names a week', () => {
    expect(weekLabel('2026-12-21')).toBe('21 to 27 Dec 2026');
    expect(weekLabel('2026-12-28')).toBe('28 Dec to 3 Jan 2027');
  });

  it('counts whole days since a stored date', () => {
    const now = new Date(2026, 11, 25, 1);
    expect(daysAgo(new Date('2026-12-25'), now)).toBe('Today');
    expect(daysAgo(new Date('2026-12-24'), now)).toBe('Yesterday');
    expect(daysAgo(new Date('2026-12-13'), now)).toBe('12 days ago');
    expect(daysAgo(new Date('2026-12-28'), now)).toBe('28 Dec 2026');
  });
});
