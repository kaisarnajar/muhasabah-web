import { describe, expect, it } from 'vitest';
import { getPeriodRange, isInRange } from '@/lib/period';

const sunday = new Date('2026-03-01T10:00:00Z');
const iso = (date: Date | null) => date?.toISOString() ?? null;
const range = (...args: Parameters<typeof getPeriodRange>) => {
  const { start, end } = getPeriodRange(...args);
  return [iso(start), iso(end)];
};

describe('getPeriodRange', () => {
  it('covers whole days, with weeks from Monday to Sunday', () => {
    expect(range('day', '', '', sunday)).toEqual(['2026-03-01T00:00:00.000Z', '2026-03-01T23:59:59.999Z']);
    expect(range('week', '', '', sunday)).toEqual(['2026-02-23T00:00:00.000Z', '2026-03-01T23:59:59.999Z']);
    expect(range('week', '', '', new Date('2026-03-02T00:00:00Z'))[0]).toBe('2026-03-02T00:00:00.000Z');
    expect(range('month', '', '', new Date('2028-02-29T12:00:00Z'))).toEqual(['2028-02-01T00:00:00.000Z', '2028-02-29T23:59:59.999Z']);
    expect(range('year', '', '', sunday)).toEqual(['2026-01-01T00:00:00.000Z', '2026-12-31T23:59:59.999Z']);
  });

  it('leaves missing custom dates and "all" open', () => {
    expect(range('all')).toEqual([null, null]);
    expect(range('custom', '2026-01-05')).toEqual(['2026-01-05T00:00:00.000Z', null]);
    expect(isInRange(sunday, getPeriodRange('custom', '', '2026-02-28'))).toBe(false);
    expect(isInRange(sunday, getPeriodRange('custom', '2026-03-01', '2026-03-01'))).toBe(true);
  });
});
